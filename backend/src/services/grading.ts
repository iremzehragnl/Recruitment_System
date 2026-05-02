import { prisma } from "../prisma.js";
import type { SectionScore } from "../../../shared/types/index.js";
import { HttpError } from "../middleware/error.js";

const AUTO_GRADED = new Set(["MULTIPLE_CHOICE", "TRUE_FALSE"]);

export const gradeSubmission = async (submissionId: string) => {
  const submission = await prisma.submission.findUnique({
    where: { id: submissionId },
    include: {
      answers: true,
      application: { include: { job: { include: { assessment: { include: { questions: true } } } } } },
    },
  });
  if (!submission) throw new HttpError(404, "Submission not found");
  const assessment = submission.application.job.assessment;
  if (!assessment) throw new HttpError(400, "No assessment attached to job");

  const answersByQuestion = new Map(submission.answers.map((a) => [a.questionId, a]));

  let autoGradedTotalPoints = 0;
  let autoGradedAwarded = 0;
  const sectionBuckets = new Map<string, { score: number; total: number }>();

  for (const q of assessment.questions) {
    const sectionKey = q.section ?? "Overall";
    const bucket = sectionBuckets.get(sectionKey) ?? { score: 0, total: 0 };

    if (AUTO_GRADED.has(q.type)) {
      const ans = answersByQuestion.get(q.id);
      const isCorrect = !!ans && ans.value === q.correctAnswer;
      const awarded = isCorrect ? q.points : 0;

      bucket.total += q.points;
      bucket.score += awarded;
      autoGradedTotalPoints += q.points;
      autoGradedAwarded += awarded;

      if (ans) {
        await prisma.answer.update({
          where: { id: ans.id },
          data: { isCorrect, awarded },
        });
      }
    }
    sectionBuckets.set(sectionKey, bucket);
  }

  const scorePct =
    autoGradedTotalPoints > 0
      ? Math.round((autoGradedAwarded / autoGradedTotalPoints) * 100)
      : 0;

  const sectionScores: SectionScore[] = Array.from(sectionBuckets.entries())
    .filter(([, v]) => v.total > 0)
    .map(([name, v]) => ({ name, score: v.score, total: v.total }));

  const passed = scorePct >= assessment.passingScore;

  await prisma.$transaction([
    prisma.submission.update({
      where: { id: submissionId },
      data: {
        status: "GRADED",
        submittedAt: new Date(),
        score: scorePct,
        sectionScores: sectionScores as unknown as object,
      },
    }),
    prisma.application.update({
      where: { id: submission.applicationId },
      data: { status: passed ? "PASSED" : "FAILED" },
    }),
  ]);

  return { score: scorePct, passed, sectionScores };
};
