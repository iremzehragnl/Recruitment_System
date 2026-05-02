import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../prisma.js";
import { validate } from "../../middleware/validate.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/error.js";
import { ApplicationStatusUpdateSchema } from "../../../../shared/types/index.js";
import { startSubmissionForApplication } from "../submissions/submissions.service.js";

export const applicationsRouter: Router = Router();

const IdParam = z.object({ id: z.string().uuid() });

applicationsRouter.get(
  "/",
  requireAuth,
  async (req, res, next) => {
    try {
      const where =
        req.user!.role === "CANDIDATE"
          ? { candidateId: req.user!.id }
          : req.user!.companyId
            ? { job: { companyId: req.user!.companyId } }
            : { id: "none" };
      const applications = await prisma.application.findMany({
        where,
        include: {
          job: {
            select: {
              id: true,
              title: true,
              company: { select: { name: true } },
              assessment: { select: { id: true } },
            },
          },
          submission: { select: { id: true, status: true, score: true } },
        },
        orderBy: { appliedAt: "desc" },
      });
      res.json({ applications });
    } catch (err) {
      next(err);
    }
  }
);

applicationsRouter.get(
  "/:id",
  requireAuth,
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      const application = await prisma.application.findUnique({
        where: { id: req.params.id },
        include: {
          job: { include: { company: true, assessment: true } },
          candidate: { select: { id: true, name: true, email: true, avatar: true } },
          submission: { include: { answers: true } },
        },
      });
      if (!application) throw new HttpError(404, "Application not found");

      const isOwner = application.candidateId === req.user!.id;
      const isCompany =
        req.user!.role === "BUSINESS" && application.job.companyId === req.user!.companyId;
      if (!isOwner && !isCompany) throw new HttpError(403, "Forbidden");

      res.json({ application });
    } catch (err) {
      next(err);
    }
  }
);

applicationsRouter.post(
  "/:id/submission/start",
  requireAuth,
  requireRole("CANDIDATE"),
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      const result = await startSubmissionForApplication(req.params.id, req.user!.id);
      res.json(result);
    } catch (err) {
      next(err);
    }
  }
);

applicationsRouter.patch(
  "/:id/status",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: IdParam, body: ApplicationStatusUpdateSchema }),
  async (req, res, next) => {
    try {
      const application = await prisma.application.findUnique({
        where: { id: req.params.id },
        include: { job: true },
      });
      if (!application) throw new HttpError(404, "Application not found");
      if (application.job.companyId !== req.user!.companyId) throw new HttpError(403, "Forbidden");
      const updated = await prisma.application.update({
        where: { id: req.params.id },
        data: { status: req.body.status },
      });
      res.json({ application: updated });
    } catch (err) {
      next(err);
    }
  }
);
