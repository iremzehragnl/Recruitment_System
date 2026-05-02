-- AlterTable
ALTER TABLE "CandidateProfile" ADD COLUMN     "cvFilename" TEXT,
ADD COLUMN     "cvMimeType" TEXT,
ADD COLUMN     "cvSize" INTEGER,
ADD COLUMN     "cvUpdatedAt" TIMESTAMP(3);
