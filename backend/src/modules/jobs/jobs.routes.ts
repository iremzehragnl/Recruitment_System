import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../prisma.js";
import { validate } from "../../middleware/validate.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/error.js";
import {
  JobCreateSchema,
  JobUpdateSchema,
  ApplicantListQuerySchema,
  AssessmentCreateSchema,
} from "../../../../shared/types/index.js";
import { listApplicantsForJob } from "../applications/applications.service.js";
import {
  createAssessmentForJob,
  getAssessmentByJobId,
} from "../assessments/assessments.service.js";

export const jobsRouter: Router = Router();

const IdParam = z.object({ id: z.string().uuid() });

jobsRouter.get("/", requireAuth, async (req, res, next) => {
  try {
    const where =
      req.user!.role === "BUSINESS" && req.user!.companyId
        ? { companyId: req.user!.companyId }
        : { status: "OPEN" as const };
    const jobs = await prisma.job.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include: {
        assessment: { select: { id: true, timeLimitMin: true, passingScore: true, shareSlug: true } },
        _count: { select: { applications: true } },
      },
    });
    res.json({ jobs });
  } catch (err) {
    next(err);
  }
});

jobsRouter.post(
  "/",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ body: JobCreateSchema }),
  async (req, res, next) => {
    try {
      if (!req.user!.companyId) throw new HttpError(400, "User is not attached to a company");
      const job = await prisma.job.create({
        data: {
          companyId: req.user!.companyId,
          title: req.body.title,
          description: req.body.description,
          skills: req.body.skills,
          deadline: req.body.deadline ? new Date(req.body.deadline) : null,
          status: req.body.status ?? "OPEN",
        },
      });
      res.status(201).json({ job });
    } catch (err) {
      next(err);
    }
  }
);

jobsRouter.get(
  "/:id",
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      const job = await prisma.job.findUnique({
        where: { id: req.params.id },
        include: {
          company: { select: { id: true, name: true, logo: true } },
          assessment: true,
        },
      });
      if (!job) throw new HttpError(404, "Job not found");
      res.json({ job });
    } catch (err) {
      next(err);
    }
  }
);

jobsRouter.patch(
  "/:id",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: IdParam, body: JobUpdateSchema }),
  async (req, res, next) => {
    try {
      const existing = await prisma.job.findUnique({ where: { id: req.params.id } });
      if (!existing) throw new HttpError(404, "Job not found");
      if (existing.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");

      const job = await prisma.job.update({
        where: { id: req.params.id },
        data: {
          ...req.body,
          deadline:
            req.body.deadline === undefined
              ? undefined
              : req.body.deadline === null
                ? null
                : new Date(req.body.deadline),
        },
      });
      res.json({ job });
    } catch (err) {
      next(err);
    }
  }
);

jobsRouter.get(
  "/:id/applicants",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: IdParam, query: ApplicantListQuerySchema }),
  async (req, res, next) => {
    try {
      const job = await prisma.job.findUnique({ where: { id: req.params.id } });
      if (!job) throw new HttpError(404, "Job not found");
      if (job.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");
      const candidates = await listApplicantsForJob(req.params.id, {
        search: (req.query.search as string | undefined) ?? undefined,
        status:
          (req.query.status as "all" | "passed" | "failed" | "pending" | undefined) ?? "all",
      });
      res.json({ candidates });
    } catch (err) {
      next(err);
    }
  }
);

jobsRouter.post(
  "/:id/apply",
  requireAuth,
  requireRole("CANDIDATE"),
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      const job = await prisma.job.findUnique({ where: { id: req.params.id } });
      if (!job) throw new HttpError(404, "Job not found");
      const application = await prisma.application.upsert({
        where: { jobId_candidateId: { jobId: job.id, candidateId: req.user!.id } },
        create: { jobId: job.id, candidateId: req.user!.id },
        update: {},
      });
      res.status(201).json({ application });
    } catch (err) {
      next(err);
    }
  }
);

jobsRouter.post(
  "/:id/assessment",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: IdParam, body: AssessmentCreateSchema }),
  async (req, res, next) => {
    try {
      const job = await prisma.job.findUnique({ where: { id: req.params.id } });
      if (!job) throw new HttpError(404, "Job not found");
      if (job.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");
      const assessment = await createAssessmentForJob(job.id, req.body);
      res.status(201).json({ assessment });
    } catch (err) {
      next(err);
    }
  }
);

jobsRouter.get(
  "/:id/assessment",
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      const assessment = await getAssessmentByJobId(req.params.id);
      if (!assessment) throw new HttpError(404, "Assessment not found");
      res.json({ assessment });
    } catch (err) {
      next(err);
    }
  }
);

jobsRouter.delete(
  "/:id",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      const existing = await prisma.job.findUnique({ where: { id: req.params.id } });
      if (!existing) throw new HttpError(404, "Job not found");
      if (existing.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");
      await prisma.job.delete({ where: { id: req.params.id } });
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);
