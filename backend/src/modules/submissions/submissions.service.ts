import { prisma } from "../../prisma.js";
import { HttpError } from "../../middleware/error.js";

const shuffle = <T>(arr: T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

export const startSubmissionForApplication = async (
  applicationId: string,
  candidateId: string
) => {
  const application = await prisma.application.findUnique({
    where: { id: applicationId },
    include: { job: { include: { assessment: { include: { questions: true } } } } },
  });
  if (!application) throw new HttpError(404, "Application not found");
  if (application.candidateId !== candidateId) throw new HttpError(403, "Forbidden");
  const assessment = application.job.assessment;
  if (!assessment) throw new HttpError(400, "No assessment attached to this job");

  const submission = await prisma.submission.upsert({
    where: { applicationId: application.id },
    create: { applicationId: application.id },
    update: {},
  });

  const questions = assessment.randomize
    ? shuffle(assessment.questions)
    : [...assessment.questions].sort((a, b) => a.order - b.order);

  return {
    submission,
    assessment: {
      id: assessment.id,
      timeLimitMin: assessment.timeLimitMin,
      passingScore: assessment.passingScore,
      randomize: assessment.randomize,
    },
    questions: questions.map((q) => ({
      id: q.id,
      type: q.type,
      text: q.text,
      points: q.points,
      required: q.required,
      options: q.options,
      order: q.order,
      section: q.section,
    })),
  };
};
