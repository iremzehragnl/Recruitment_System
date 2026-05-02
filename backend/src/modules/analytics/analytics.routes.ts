import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../prisma.js";
import { validate } from "../../middleware/validate.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/error.js";
import type { AnalyticsDTO, CandidateDTO } from "../../../../shared/types/index.js";
import { listApplicantsForJob } from "../applications/applications.service.js";

export const analyticsRouter: Router = Router();

const JobIdParam = z.object({ jobId: z.string().uuid() });

const SCORE_BUCKETS = [
  { range: "0-20", min: 0, max: 20 },
  { range: "21-40", min: 21, max: 40 },
  { range: "41-60", min: 41, max: 60 },
  { range: "61-80", min: 61, max: 80 },
  { range: "81-100", min: 81, max: 100 },
];

analyticsRouter.get(
  "/jobs/:jobId",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: JobIdParam }),
  async (req, res, next) => {
    try {
      const job = await prisma.job.findUnique({
        where: { id: req.params.jobId },
        include: {
          assessment: { include: { questions: { orderBy: { order: "asc" } } } },
        },
      });
      if (!job) throw new HttpError(404, "Job not found");
      if (job.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");

      const applications = await prisma.application.findMany({
        where: { jobId: job.id },
        include: { submission: { include: { answers: true } } },
      });

      const scored = applications.filter(
        (a) => a.submission?.status === "GRADED" && typeof a.submission.score === "number"
      );

      const scoreDistribution = SCORE_BUCKETS.map((b) => ({
        range: b.range,
        count: scored.filter((a) => {
          const s = a.submission!.score!;
          return s >= b.min && s <= b.max;
        }).length,
      }));

      const passFail = {
        passed: applications.filter((a) => a.status === "PASSED" || a.status === "APPROVED").length,
        failed: applications.filter((a) => a.status === "FAILED" || a.status === "REJECTED").length,
      };

      const questions = job.assessment?.questions ?? [];
      const questionAverages = questions.map((q, i) => {
        let totalAwarded = 0;
        let count = 0;
        for (const a of scored) {
          const ans = a.submission!.answers.find((x) => x.questionId === q.id);
          if (ans && typeof ans.awarded === "number") {
            totalAwarded += ans.awarded;
            count += 1;
          }
        }
        return {
          question: `Q${i + 1}`,
          average: count > 0 ? Number((totalAwarded / count).toFixed(2)) : 0,
        };
      });

      const candidates = await listApplicantsForJob(job.id, { status: "all" });
      const topCandidates: CandidateDTO[] = [...candidates]
        .filter((c) => c.status !== "pending")
        .sort((a, b) => b.score - a.score)
        .slice(0, 5);

      const response: AnalyticsDTO = {
        scoreDistribution,
        passFail,
        questionAverages,
        topCandidates,
      };

      res.json(response);
    } catch (err) {
      next(err);
    }
  }
);

analyticsRouter.get("/overview", requireAuth, requireRole("BUSINESS"), async (req, res, next) => {
  try {
    if (!req.user!.companyId) throw new HttpError(400, "Not attached to a company");
    const [totalJobs, openJobs, totalApplications, gradedSubs] = await Promise.all([
      prisma.job.count({ where: { companyId: req.user!.companyId } }),
      prisma.job.count({ where: { companyId: req.user!.companyId, status: "OPEN" } }),
      prisma.application.count({ where: { job: { companyId: req.user!.companyId } } }),
      prisma.submission.findMany({
        where: {
          status: "GRADED",
          application: { job: { companyId: req.user!.companyId } },
        },
        select: { score: true },
      }),
    ]);
    const avg =
      gradedSubs.length > 0
        ? Math.round(gradedSubs.reduce((s, x) => s + (x.score ?? 0), 0) / gradedSubs.length)
        : 0;
    res.json({
      totalJobs,
      openJobs,
      totalApplications,
      gradedSubmissions: gradedSubs.length,
      averageScore: avg,
    });
  } catch (err) {
    next(err);
  }
});
