import crypto from "node:crypto";
import { prisma } from "../../prisma.js";
import { HttpError } from "../../middleware/error.js";
import type {
  AssessmentCreateInput,
  AssessmentUpdateInput,
  QuestionInput,
} from "../../../../shared/types/index.js";

const makeSlug = (title: string): string => {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
  const suffix = crypto.randomBytes(3).toString("hex");
  return `${base || "assessment"}-${suffix}`;
};

export const createAssessmentForJob = async (
  jobId: string,
  input: AssessmentCreateInput
) => {
  const job = await prisma.job.findUniqueOrThrow({ where: { id: jobId } });
  const existing = await prisma.assessment.findUnique({ where: { jobId } });
  if (existing) throw new HttpError(409, "Assessment already exists for this job");

  return prisma.assessment.create({
    data: {
      jobId,
      timeLimitMin: input.timeLimitMin,
      passingScore: input.passingScore,
      randomize: input.randomize,
      shareSlug: makeSlug(job.title),
      questions: {
        create: input.questions.map((q, i) => ({
          type: q.type,
          text: q.text,
          points: q.points,
          required: q.required,
          options: q.options,
          correctAnswer: q.correctAnswer ?? null,
          section: q.section ?? null,
          order: q.order ?? i,
        })),
      },
    },
    include: { questions: { orderBy: { order: "asc" } } },
  });
};

export const getAssessmentByJobId = (jobId: string) =>
  prisma.assessment.findUnique({
    where: { jobId },
    include: { questions: { orderBy: { order: "asc" } } },
  });

export const getAssessmentById = (id: string) =>
  prisma.assessment.findUnique({
    where: { id },
    include: { questions: { orderBy: { order: "asc" } } },
  });

export const getAssessmentBySlug = (slug: string) =>
  prisma.assessment.findUnique({
    where: { shareSlug: slug },
    include: {
      questions: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          type: true,
          text: true,
          points: true,
          required: true,
          options: true,
          order: true,
          section: true,
        },
      },
      job: { select: { id: true, title: true, company: { select: { name: true } } } },
    },
  });

export const updateAssessment = async (id: string, input: AssessmentUpdateInput) => {
  await prisma.assessment.findUniqueOrThrow({ where: { id } });
  return prisma.assessment.update({ where: { id }, data: input });
};

export const addQuestion = async (assessmentId: string, input: QuestionInput) => {
  const last = await prisma.question.findFirst({
    where: { assessmentId },
    orderBy: { order: "desc" },
    select: { order: true },
  });
  return prisma.question.create({
    data: {
      assessmentId,
      type: input.type,
      text: input.text,
      points: input.points,
      required: input.required,
      options: input.options,
      correctAnswer: input.correctAnswer ?? null,
      section: input.section ?? null,
      order: input.order ?? (last?.order ?? -1) + 1,
    },
  });
};

export const updateQuestion = (id: string, input: Partial<QuestionInput>) =>
  prisma.question.update({
    where: { id },
    data: {
      type: input.type,
      text: input.text,
      points: input.points,
      required: input.required,
      options: input.options,
      correctAnswer: input.correctAnswer ?? undefined,
      section: input.section ?? undefined,
      order: input.order,
    },
  });

export const deleteQuestion = (id: string) => prisma.question.delete({ where: { id } });
