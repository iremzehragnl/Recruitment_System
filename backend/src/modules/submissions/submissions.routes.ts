import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../prisma.js";
import { validate } from "../../middleware/validate.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/error.js";
import { AnswerUpsertSchema } from "../../../../shared/types/index.js";
import { gradeSubmission } from "../../services/grading.js";

export const submissionsRouter: Router = Router();

const IdParam = z.object({ id: z.string().uuid() });

const assertCandidateOwnsSubmission = async (submissionId: string, userId: string) => {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: { application: true },
  });
  if (!submission) throw new HttpError(404, "Submission not found");
  if (submission.application.candidateId !== userId) throw new HttpError(403, "Forbidden");
  return submission;
};

submissionsRouter.get(
  "/:id",
  requireAuth,
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      const submission = await prisma.submission.findUnique({
        where: { id: req.params.id },
        include: {
          application: { include: { job: { include: { assessment: true } } } },
          answers: true,
        },
      });
      if (!submission) throw new HttpError(404, "Submission not found");
      const isOwner = submission.application.candidateId === req.user!.id;
      const isCompany =
        req.user!.role === "BUSINESS" &&
        submission.application.job.companyId === req.user!.companyId;
      if (!isOwner && !isCompany) throw new HttpError(403, "Forbidden");
      res.json({ submission });
    } catch (err) {
      next(err);
    }
  }
);

submissionsRouter.patch(
  "/:id/answers",
  requireAuth,
  requireRole("CANDIDATE"),
  validate({ params: IdParam, body: AnswerUpsertSchema }),
  async (req, res, next) => {
    try {
      const submission = await assertCandidateOwnsSubmission(req.params.id, req.user!.id);
      if (submission.status !== "IN_PROGRESS") {
        throw new HttpError(409, "Submission is not editable");
      }
      const answer = await prisma.answer.upsert({
        where: {
          submissionId_questionId: {
            submissionId: submission.id,
            questionId: req.body.questionId,
          },
        },
        create: {
          submissionId: submission.id,
          questionId: req.body.questionId,
          value: req.body.value,
        },
        update: { value: req.body.value },
      });
      res.json({ answer });
    } catch (err) {
      next(err);
    }
  }
);

submissionsRouter.post(
  "/:id/submit",
  requireAuth,
  requireRole("CANDIDATE"),
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      const submission = await assertCandidateOwnsSubmission(req.params.id, req.user!.id);
      if (submission.status === "GRADED") {
        res.json({ score: submission.score, alreadyGraded: true });
        return;
      }
      const result = await gradeSubmission(submission.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);
