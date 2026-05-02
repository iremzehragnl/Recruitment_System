import { Router } from "express";
import { z } from "zod";
import { validate } from "../../middleware/validate.js";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/error.js";
import { listApplicants } from "./applications.service.js";

export const applicantsRouter: Router = Router();

const ListQuery = z.object({
  jobId: z.string().uuid().optional(),
  search: z.string().optional(),
  status: z.enum(["all", "passed", "failed", "pending"]).optional().default("all"),
});

// GET /api/v1/applicants?jobId=&search=&status=
// Returns all applicants for the current business's company. Optional jobId
// narrows it down. This is what the global Dashboard + Applicants page use.
applicantsRouter.get(
  "/",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ query: ListQuery }),
  async (req, res, next) => {
    try {
      if (!req.user!.companyId) {
        throw new HttpError(400, "User is not attached to a company");
      }
      const candidates = await listApplicants({
        companyId: req.user!.companyId,
        jobId: (req.query.jobId as string | undefined) ?? undefined,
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
