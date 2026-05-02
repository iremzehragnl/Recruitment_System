import fs from "node:fs";
import path from "node:path";
import { prisma } from "../../prisma.js";
import { HttpError } from "../../middleware/error.js";
import { CV_DIR } from "../../middleware/upload.js";
import type { ProfileUpdateInput, CvInfoDTO } from "../../../../shared/types/index.js";

export const cvPathForUser = (userId: string): string =>
  path.join(CV_DIR, `${userId}.pdf`);

export const updateUserProfile = async (userId: string, role: string, input: ProfileUpdateInput) => {
  const data: { name?: string } = {};
  if (input.name !== undefined) data.name = input.name;

  const user = await prisma.user.update({
    where: { id: userId },
    data,
    select: { id: true, email: true, role: true, companyId: true, name: true, avatar: true },
  });

  if (role === "CANDIDATE" && (input.experience !== undefined || input.skills !== undefined)) {
    await prisma.candidateProfile.upsert({
      where: { userId },
      create: {
        userId,
        experience: input.experience ?? 0,
        skills: input.skills ?? [],
      },
      update: {
        ...(input.experience !== undefined ? { experience: input.experience } : {}),
        ...(input.skills !== undefined ? { skills: input.skills } : {}),
      },
    });
  }

  return user;
};

export const getCandidateCvInfo = async (userId: string): Promise<CvInfoDTO | null> => {
  const profile = await prisma.candidateProfile.findUnique({ where: { userId } });
  if (!profile || !profile.cvFilename || !profile.cvMimeType || !profile.cvSize || !profile.cvUpdatedAt) {
    return null;
  }
  return {
    filename: profile.cvFilename,
    mimeType: profile.cvMimeType,
    size: profile.cvSize,
    updatedAt: profile.cvUpdatedAt.toISOString(),
  };
};

export const saveCandidateCv = async (
  userId: string,
  file: Express.Multer.File
): Promise<CvInfoDTO> => {
  const profile = await prisma.candidateProfile.upsert({
    where: { userId },
    create: {
      userId,
      experience: 0,
      skills: [],
      cvFilename: file.originalname,
      cvMimeType: file.mimetype,
      cvSize: file.size,
      cvUpdatedAt: new Date(),
    },
    update: {
      cvFilename: file.originalname,
      cvMimeType: file.mimetype,
      cvSize: file.size,
      cvUpdatedAt: new Date(),
    },
  });
  return {
    filename: profile.cvFilename!,
    mimeType: profile.cvMimeType!,
    size: profile.cvSize!,
    updatedAt: profile.cvUpdatedAt!.toISOString(),
  };
};

export const deleteCandidateCv = async (userId: string): Promise<void> => {
  const filePath = cvPathForUser(userId);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
    } catch {
      // ignore
    }
  }
  await prisma.candidateProfile
    .update({
      where: { userId },
      data: {
        cvFilename: null,
        cvMimeType: null,
        cvSize: null,
        cvUpdatedAt: null,
      },
    })
    .catch(() => undefined);
};

export const ensureBusinessMayViewCandidateCv = async (
  candidateUserId: string,
  businessCompanyId: string | null
): Promise<void> => {
  if (!businessCompanyId) throw new HttpError(403, "Forbidden");
  const match = await prisma.application.findFirst({
    where: {
      candidateId: candidateUserId,
      job: { companyId: businessCompanyId },
    },
    select: { id: true },
  });
  if (!match) throw new HttpError(403, "This candidate has not applied to your company");
};
