import { prisma } from "../src/prisma.js";
import { createApp } from "../src/app.js";

export const app = createApp();

export const truncate = async () => {
  await prisma.answer.deleteMany();
  await prisma.submission.deleteMany();
  await prisma.application.deleteMany();
  await prisma.question.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.job.deleteMany();
  await prisma.candidateProfile.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();
};

export const disconnect = () => prisma.$disconnect();
