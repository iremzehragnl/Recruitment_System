import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError, type ZodIssue } from "zod";
import { logger } from "../logger.js";

export class HttpError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

export const notFoundHandler: RequestHandler = (_req, res) => {
  res.status(404).json({ error: "Not Found" });
};

// Structural ZodError check: resilient to multiple copies of `zod` in the
// dependency tree. `instanceof ZodError` fails when the schema was built with
// one copy of zod (e.g. ../shared/types resolving to the root node_modules)
// and the handler imports ZodError from another copy (backend/node_modules).
const isZodError = (err: unknown): err is ZodError => {
  if (err instanceof ZodError) return true;
  if (typeof err !== "object" || err === null) return false;
  const e = err as { name?: unknown; issues?: unknown };
  return e.name === "ZodError" && Array.isArray(e.issues);
};

const flattenZodIssues = (issues: ZodIssue[]) => {
  const fieldErrors: Record<string, string[]> = {};
  const formErrors: string[] = [];
  for (const issue of issues) {
    if (issue.path.length === 0) {
      formErrors.push(issue.message);
    } else {
      const key = String(issue.path[0]);
      (fieldErrors[key] ??= []).push(issue.message);
    }
  }
  return { fieldErrors, formErrors };
};

const buildValidationMessage = (issues: ZodIssue[]) => {
  const first = issues[0];
  if (!first) return "Validation failed";
  const field = first.path.length ? String(first.path[0]) : null;
  return field ? `${field}: ${first.message}` : first.message;
};

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (isZodError(err)) {
    const issues = err.issues ?? [];
    res.status(400).json({
      error: buildValidationMessage(issues),
      details: flattenZodIssues(issues),
    });
    return;
  }
  if (err instanceof HttpError) {
    res.status(err.status).json({ error: err.message, details: err.details });
    return;
  }
  logger.error({ err }, "Unhandled error");
  res.status(500).json({ error: "Internal Server Error" });
};
