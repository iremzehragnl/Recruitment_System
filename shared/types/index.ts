import { z } from "zod";

export const RoleSchema = z.enum(["BUSINESS", "CANDIDATE", "ADMIN"]);
export type Role = z.infer<typeof RoleSchema>;

export const JobStatusSchema = z.enum(["DRAFT", "OPEN", "CLOSED"]);
export type JobStatus = z.infer<typeof JobStatusSchema>;

export const QuestionTypeSchema = z.enum([
  "MULTIPLE_CHOICE",
  "TRUE_FALSE",
  "SHORT_ANSWER",
  "FILE_UPLOAD",
]);
export type QuestionType = z.infer<typeof QuestionTypeSchema>;

export const ApplicationStatusSchema = z.enum([
  "PENDING",
  "PASSED",
  "FAILED",
  "APPROVED",
  "REJECTED",
  "INTERVIEW",
]);
export type ApplicationStatus = z.infer<typeof ApplicationStatusSchema>;

export const SubmissionStatusSchema = z.enum(["IN_PROGRESS", "SUBMITTED", "GRADED"]);
export type SubmissionStatus = z.infer<typeof SubmissionStatusSchema>;

export const AiMatchSchema = z.enum(["Strong Fit", "Moderate Fit", "Low Fit"]);
export type AiMatch = z.infer<typeof AiMatchSchema>;

export const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(100),
  name: z.string().min(1).max(100),
  role: RoleSchema,
  companyName: z.string().min(1).max(100).optional(),
});
export type RegisterInput = z.infer<typeof RegisterSchema>;

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const RefreshSchema = z.object({
  refreshToken: z.string().min(10),
});
export type RefreshInput = z.infer<typeof RefreshSchema>;

/** Reject deadlines before the start of today (UTC). */
const futureOrTodayDeadline = z
  .string()
  .datetime()
  .nullable()
  .optional()
  .refine(
    (val) => {
      if (val == null) return true;
      const d = new Date(val);
      if (Number.isNaN(d.getTime())) return false;
      const today = new Date();
      today.setUTCHours(0, 0, 0, 0);
      return d.getTime() >= today.getTime();
    },
    { message: "Deadline must be today or in the future" }
  );

export const JobCreateSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().min(1).max(5000),
  skills: z.array(z.string().min(1)).default([]),
  deadline: futureOrTodayDeadline,
  status: JobStatusSchema.optional(),
});
export type JobCreateInput = z.infer<typeof JobCreateSchema>;

export const JobUpdateSchema = JobCreateSchema.partial();
export type JobUpdateInput = z.infer<typeof JobUpdateSchema>;

export const QuestionInputSchema = z.object({
  type: QuestionTypeSchema,
  text: z.string().min(1),
  points: z.number().int().min(0).max(1000).default(10),
  required: z.boolean().default(true),
  options: z.array(z.string()).default([]),
  correctAnswer: z.string().nullable().optional(),
  section: z.string().nullable().optional(),
  order: z.number().int().min(0).optional(),
});
export type QuestionInput = z.infer<typeof QuestionInputSchema>;

export const AssessmentCreateSchema = z.object({
  timeLimitMin: z.number().int().min(1).max(600).default(30),
  passingScore: z.number().int().min(0).max(100).default(70),
  randomize: z.boolean().default(false),
  questions: z.array(QuestionInputSchema).default([]),
});
export type AssessmentCreateInput = z.infer<typeof AssessmentCreateSchema>;

export const AssessmentUpdateSchema = z.object({
  timeLimitMin: z.number().int().min(1).max(600).optional(),
  passingScore: z.number().int().min(0).max(100).optional(),
  randomize: z.boolean().optional(),
});
export type AssessmentUpdateInput = z.infer<typeof AssessmentUpdateSchema>;

export const ApplicationStatusUpdateSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED", "INTERVIEW"]),
});
export type ApplicationStatusUpdateInput = z.infer<typeof ApplicationStatusUpdateSchema>;

export const ApplicantListQuerySchema = z.object({
  search: z.string().optional(),
  status: z.enum(["all", "passed", "failed", "pending"]).optional().default("all"),
});
export type ApplicantListQuery = z.infer<typeof ApplicantListQuerySchema>;

export const ProfileUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  experience: z.number().int().min(0).max(80).optional(),
  skills: z.array(z.string().min(1).max(50)).max(50).optional(),
});
export type ProfileUpdateInput = z.infer<typeof ProfileUpdateSchema>;

export interface CvInfoDTO {
  filename: string;
  mimeType: string;
  size: number;
  updatedAt: string;
}

export const AnswerUpsertSchema = z.object({
  questionId: z.string().uuid(),
  value: z.string(),
});
export type AnswerUpsertInput = z.infer<typeof AnswerUpsertSchema>;

export const SectionScoreSchema = z.object({
  name: z.string(),
  score: z.number(),
  total: z.number(),
});
export type SectionScore = z.infer<typeof SectionScoreSchema>;

export interface CandidateDTO {
  id: string;
  candidateId: string;
  name: string;
  email: string;
  score: number;
  status: "passed" | "failed" | "pending";
  skills: string[];
  experience: number;
  appliedDate: string;
  avatar: string;
  aiMatch: AiMatch;
  sectionScores: SectionScore[];
  hasCv: boolean;
  /** Set when listing applicants across multiple jobs (company-wide view). */
  jobTitle?: string;
}

export interface AnalyticsDTO {
  scoreDistribution: { range: string; count: number }[];
  passFail: { passed: number; failed: number };
  questionAverages: { question: string; average: number }[];
  topCandidates: CandidateDTO[];
}
