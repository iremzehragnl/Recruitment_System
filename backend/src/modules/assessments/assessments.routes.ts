import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../prisma.js";
import { validate } from "../../middleware/validate.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/error.js";
import {
  AssessmentUpdateSchema,
  QuestionInputSchema,
} from "../../../../shared/types/index.js";
import {
  addQuestion,
  deleteQuestion,
  getAssessmentById,
  getAssessmentBySlug,
  updateAssessment,
  updateQuestion,
} from "./assessments.service.js";

export const assessmentsRouter: Router = Router();

const IdParam = z.object({ id: z.string().uuid() });
const SlugParam = z.object({ shareSlug: z.string().min(1) });

assessmentsRouter.get(
  "/slug/:shareSlug",
  validate({ params: SlugParam }),
  async (req, res, next) => {
    try {
      const assessment = await getAssessmentBySlug(req.params.shareSlug);
      if (!assessment) throw new HttpError(404, "Assessment not found");
      res.json({ assessment });
    } catch (err) {
      next(err);
    }
  }
);

assessmentsRouter.get(
  "/:id",
  requireAuth,
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      const assessment = await getAssessmentById(req.params.id);
      if (!assessment) throw new HttpError(404, "Assessment not found");
      res.json({ assessment });
    } catch (err) {
      next(err);
    }
  }
);

assessmentsRouter.patch(
  "/:id",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: IdParam, body: AssessmentUpdateSchema }),
  async (req, res, next) => {
    try {
      const existing = await prisma.assessment.findUnique({
        where: { id: req.params.id },
        include: { job: true },
      });
      if (!existing) throw new HttpError(404, "Assessment not found");
      if (existing.job.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");
      const assessment = await updateAssessment(req.params.id, req.body);
      res.json({ assessment });
    } catch (err) {
      next(err);
    }
  }
);

assessmentsRouter.post(
  "/:id/questions",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: IdParam, body: QuestionInputSchema }),
  async (req, res, next) => {
    try {
      const existing = await prisma.assessment.findUnique({
        where: { id: req.params.id },
        include: { job: true },
      });
      if (!existing) throw new HttpError(404, "Assessment not found");
      if (existing.job.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");
      const question = await addQuestion(req.params.id, req.body);
      res.status(201).json({ question });
    } catch (err) {
      next(err);
    }
  }
);

const QuestionIdParam = z.object({ questionId: z.string().uuid() });

assessmentsRouter.patch(
  "/questions/:questionId",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: QuestionIdParam, body: QuestionInputSchema.partial() }),
  async (req, res, next) => {
    try {
      const q = await prisma.question.findUnique({
        where: { id: req.params.questionId },
        include: { assessment: { include: { job: true } } },
      });
      if (!q) throw new HttpError(404, "Question not found");
      if (q.assessment.job.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");
      const question = await updateQuestion(req.params.questionId, req.body);
      res.json({ question });
    } catch (err) {
      next(err);
    }
  }
);

assessmentsRouter.delete(
  "/questions/:questionId",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: QuestionIdParam }),
  async (req, res, next) => {
    try {
      const q = await prisma.question.findUnique({
        where: { id: req.params.questionId },
        include: { assessment: { include: { job: true } } },
      });
      if (!q) throw new HttpError(404, "Question not found");
      if (q.assessment.job.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");
      await deleteQuestion(req.params.questionId);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);
