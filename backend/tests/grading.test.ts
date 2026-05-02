import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "../src/prisma.js";
import { gradeSubmission } from "../src/services/grading.js";
import { truncate, disconnect } from "./helpers.js";

describe("grading service", () => {
  beforeEach(async () => {
    await truncate();
  });
  afterAll(async () => {
    await disconnect();
  });

  const seedScenario = async () => {
    const company = await prisma.company.create({ data: { name: "Acme" } });
    const candidate = await prisma.user.create({
      data: {
        email: "c@example.com",
        passwordHash: "x",
        role: "CANDIDATE",
        name: "Cand",
      },
    });
    const job = await prisma.job.create({
      data: {
        companyId: company.id,
        title: "Role",
        description: "D",
        skills: [],
      },
    });
    const assessment = await prisma.assessment.create({
      data: {
        jobId: job.id,
        shareSlug: "t-" + Math.random().toString(36).slice(2, 8),
        passingScore: 70,
        questions: {
          create: [
            {
              type: "MULTIPLE_CHOICE",
              text: "Q1",
              points: 10,
              options: ["A", "B"],
              correctAnswer: "A",
              order: 0,
            },
            {
              type: "TRUE_FALSE",
              text: "Q2",
              points: 10,
              options: ["True", "False"],
              correctAnswer: "True",
              order: 1,
            },
            {
              type: "SHORT_ANSWER",
              text: "Q3",
              points: 10,
              options: [],
              correctAnswer: null,
              order: 2,
            },
          ],
        },
      },
      include: { questions: { orderBy: { order: "asc" } } },
    });
    const application = await prisma.application.create({
      data: { jobId: job.id, candidateId: candidate.id },
    });
    const submission = await prisma.submission.create({
      data: { applicationId: application.id },
    });
    return { assessment, submission, application };
  };

  it("auto-grades MC/TF and ignores short-answer", async () => {
    const { assessment, submission } = await seedScenario();
    const [q1, q2, q3] = assessment.questions;

    await prisma.answer.createMany({
      data: [
        { submissionId: submission.id, questionId: q1.id, value: "A" },
        { submissionId: submission.id, questionId: q2.id, value: "False" },
        { submissionId: submission.id, questionId: q3.id, value: "free text" },
      ],
    });

    const result = await gradeSubmission(submission.id);
    // auto-graded total = 20, awarded = 10 (Q1 correct, Q2 wrong) => 50%
    expect(result.score).toBe(50);
    expect(result.passed).toBe(false);

    const q3Answer = await prisma.answer.findFirst({ where: { questionId: q3.id } });
    expect(q3Answer?.isCorrect).toBeNull();
    expect(q3Answer?.awarded).toBeNull();
  });

  it("marks application PASSED when score >= passingScore", async () => {
    const { assessment, submission, application } = await seedScenario();
    const [q1, q2] = assessment.questions;
    await prisma.answer.createMany({
      data: [
        { submissionId: submission.id, questionId: q1.id, value: "A" },
        { submissionId: submission.id, questionId: q2.id, value: "True" },
      ],
    });
    const result = await gradeSubmission(submission.id);
    expect(result.score).toBe(100);
    expect(result.passed).toBe(true);
    const app = await prisma.application.findUniqueOrThrow({ where: { id: application.id } });
    expect(app.status).toBe("PASSED");
  });
});
