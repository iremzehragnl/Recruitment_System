import express, { type Express } from "express";
import cors, { type CorsOptions } from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { pinoHttp } from "pino-http";
import { env } from "./env.js";
import { logger } from "./logger.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { jobsRouter } from "./modules/jobs/jobs.routes.js";
import { assessmentsRouter } from "./modules/assessments/assessments.routes.js";
import { applicationsRouter } from "./modules/applications/applications.routes.js";
import { applicantsRouter } from "./modules/applications/applicants.routes.js";
import { submissionsRouter } from "./modules/submissions/submissions.routes.js";
import { analyticsRouter } from "./modules/analytics/analytics.routes.js";
import { candidatesRouter, profileRouter } from "./modules/profile/profile.routes.js";

const configuredCorsOrigins = env.CORS_ORIGIN.split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const localhostDevOrigin = /^http:\/\/(?:localhost|127\.0\.0\.1):\d+$/;

const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      callback(null, true);
      return;
    }

    const isConfiguredOrigin = configuredCorsOrigins.includes(origin);
    const isLocalDevOrigin =
      env.NODE_ENV === "development" && localhostDevOrigin.test(origin);

    callback(null, isConfiguredOrigin || isLocalDevOrigin);
  },
  credentials: true,
};

export const createApp = (): Express => {
  const app = express();

  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "1mb" }));
  app.use(pinoHttp({ logger }));

  app.get("/health", (_req, res) => {
    res.json({ ok: true, service: "talent-scout-backend", env: env.NODE_ENV });
  });

  const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 50 });

  const api = express.Router();
  api.use("/auth", authLimiter, authRouter);
  api.use("/jobs", jobsRouter);
  api.use("/assessments", assessmentsRouter);
  api.use("/applications", applicationsRouter);
  api.use("/applicants", applicantsRouter);
  api.use("/submissions", submissionsRouter);
  api.use("/analytics", analyticsRouter);
  api.use("/profile", profileRouter);
  api.use("/candidates", candidatesRouter);

  app.use("/api/v1", api);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};
