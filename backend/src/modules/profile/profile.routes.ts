import fs from "node:fs";
import { Router } from "express";
import { z } from "zod";
import { requireAuth, requireRole } from "../../middleware/auth.js";
import { validate } from "../../middleware/validate.js";
import { cvUpload } from "../../middleware/upload.js";
import { HttpError } from "../../middleware/error.js";
import { ProfileUpdateSchema } from "../../../../shared/types/index.js";
import {
  cvPathForUser,
  deleteCandidateCv,
  ensureBusinessMayViewCandidateCv,
  getCandidateCvInfo,
  saveCandidateCv,
  updateUserProfile,
} from "./profile.service.js";

export const profileRouter: Router = Router();

profileRouter.patch(
  "/",
  requireAuth,
  validate({ body: ProfileUpdateSchema }),
  async (req, res, next) => {
    try {
      const user = await updateUserProfile(req.user!.id, req.user!.role, req.body);
      res.json({ user });
    } catch (err) {
      next(err);
    }
  }
);

profileRouter.get(
  "/cv",
  requireAuth,
  requireRole("CANDIDATE"),
  async (req, res, next) => {
    try {
      const info = await getCandidateCvInfo(req.user!.id);
      if (!info) throw new HttpError(404, "No CV uploaded");
      const filePath = cvPathForUser(req.user!.id);
      if (!fs.existsSync(filePath)) throw new HttpError(404, "CV file missing");
      res.setHeader("Content-Type", info.mimeType);
      res.setHeader(
        "Content-Disposition",
        `inline; filename="${encodeURIComponent(info.filename)}"`
      );
      res.setHeader("Content-Length", String(info.size));
      fs.createReadStream(filePath).pipe(res);
    } catch (err) {
      next(err);
    }
  }
);

profileRouter.get(
  "/cv/info",
  requireAuth,
  requireRole("CANDIDATE"),
  async (req, res, next) => {
    try {
      const info = await getCandidateCvInfo(req.user!.id);
      res.json({ cv: info });
    } catch (err) {
      next(err);
    }
  }
);

profileRouter.post(
  "/cv",
  requireAuth,
  requireRole("CANDIDATE"),
  (req, res, next) => {
    cvUpload.single("cv")(req, res, (err: unknown) => {
      if (!err) return next();
      if (err instanceof HttpError) return next(err);
      if (err && typeof err === "object" && "code" in err && (err as { code: string }).code === "LIMIT_FILE_SIZE") {
        return next(new HttpError(400, "CV must be 10 MB or smaller"));
      }
      next(new HttpError(400, "Unable to upload CV"));
    });
  },
  async (req, res, next) => {
    try {
      if (!req.file) throw new HttpError(400, "CV file is required (field name 'cv')");
      const info = await saveCandidateCv(req.user!.id, req.file);
      res.status(201).json({ cv: info });
    } catch (err) {
      next(err);
    }
  }
);

profileRouter.delete(
  "/cv",
  requireAuth,
  requireRole("CANDIDATE"),
  async (req, res, next) => {
    try {
      await deleteCandidateCv(req.user!.id);
      res.status(204).end();
    } catch (err) {
      next(err);
    }
  }
);

const IdParam = z.object({ id: z.string().uuid() });

export const candidatesRouter: Router = Router();

candidatesRouter.get(
  "/:id/cv",
  requireAuth,
  requireRole("BUSINESS"),
  validate({ params: IdParam }),
  async (req, res, next) => {
    try {
      await ensureBusinessMayViewCandidateCv(req.params.id, req.user!.companyId);
      const info = await getCandidateCvInfo(req.params.id);
      if (!info) throw new HttpError(404, "Candidate has not uploaded a CV");
      const filePath = cvPathForUser(req.params.id);
      if (!fs.existsSync(filePath)) throw new HttpError(404, "CV file missing");
      res.setHeader("Content-Type", info.mimeType);
      res.setHeader(
        "Content-Disposition",
        `inline; filename="${encodeURIComponent(info.filename)}"`
      );
      res.setHeader("Content-Length", String(info.size));
      fs.createReadStream(filePath).pipe(res);
    } catch (err) {
      next(err);
    }
  }
);
