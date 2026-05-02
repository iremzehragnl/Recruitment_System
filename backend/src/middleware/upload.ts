import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import { HttpError } from "./error.js";

export const UPLOADS_ROOT = path.resolve(process.cwd(), "uploads");
export const CV_DIR = path.join(UPLOADS_ROOT, "cv");

for (const dir of [UPLOADS_ROOT, CV_DIR]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

const MAX_CV_SIZE = 10 * 1024 * 1024;

export const cvUpload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, CV_DIR),
    filename: (req, _file, cb) => {
      const userId = req.user?.id;
      if (!userId) return cb(new HttpError(401, "Unauthorized") as Error, "");
      cb(null, `${userId}.pdf`);
    },
  }),
  limits: { fileSize: MAX_CV_SIZE, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      cb(new HttpError(400, "Only PDF files are allowed") as unknown as null, false);
      return;
    }
    cb(null, true);
  },
});
