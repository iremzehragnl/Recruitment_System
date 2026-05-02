import type { Prisma } from "@prisma/client";
import { prisma } from "../../prisma.js";
import type { CandidateDTO, SectionScore } from "../../../../shared/types/index.js";

const appStatusToUi = (status: string): "passed" | "failed" | "pending" => {
  if (status === "PASSED" || status === "APPROVED") return "passed";
  if (status === "FAILED" || status === "REJECTED") return "failed";
  return "pending";
};

const avatarFromName = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

export type ApplicantListFilters = {
  companyId?: string;
  jobId?: string;
  search?: string;
  status?: "all" | "passed" | "failed" | "pending";
};

export const listApplicants = async (
  filters: ApplicantListFilters
): Promise<CandidateDTO[]> => {
  const where: Prisma.ApplicationWhereInput = {};
  if (filters.jobId) where.jobId = filters.jobId;
  if (filters.companyId) where.job = { companyId: filters.companyId };

  const applications = await prisma.application.findMany({
    where,
    include: {
      job: { select: { title: true } },
      candidate: { include: { candidate: true } },
      submission: true,
    },
    orderBy: { appliedAt: "desc" },
  });

  const mapped: CandidateDTO[] = applications.map((a) => {
    const user = a.candidate;
    const profile = user.candidate;
    const sectionScores =
      (a.submission?.sectionScores as unknown as SectionScore[] | null) ?? [];
    return {
      id: a.id,
      candidateId: user.id,
      name: user.name,
      email: user.email,
      score: a.submission?.score ?? 0,
      status: appStatusToUi(a.status),
      skills: profile?.skills ?? [],
      experience: profile?.experience ?? 0,
      appliedDate: a.appliedAt.toISOString().slice(0, 10),
      avatar: user.avatar ?? avatarFromName(user.name),
      aiMatch: (a.aiMatch as CandidateDTO["aiMatch"]) ?? "Moderate Fit",
      sectionScores,
      hasCv: Boolean(profile?.cvFilename),
      ...(filters.jobId ? {} : { jobTitle: a.job.title }),
    };
  });

  const search = filters.search?.toLowerCase() ?? "";
  return mapped.filter((c) => {
    const matchesSearch =
      !search || c.name.toLowerCase().includes(search) || c.email.toLowerCase().includes(search);
    const matchesStatus =
      !filters.status || filters.status === "all" || c.status === filters.status;
    return matchesSearch && matchesStatus;
  });
};

// Backwards-compat helper used by GET /jobs/:id/applicants.
export const listApplicantsForJob = (
  jobId: string,
  filters: { search?: string; status?: "all" | "passed" | "failed" | "pending" }
): Promise<CandidateDTO[]> =>
  listApplicants({ jobId, search: filters.search, status: filters.status });
