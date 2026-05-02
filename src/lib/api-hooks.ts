import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, apiFormData, tokenStorage } from "./api";
import type {
  AnalyticsDTO,
  AssessmentDTO,
  AuthResponse,
  AuthUserDTO,
  CandidateDTO,
  CvInfoDTO,
  JobDTO,
  StartSubmissionResponse,
  SubmissionDTO,
} from "./api-types";

export const queryKeys = {
  me: ["auth", "me"] as const,
  jobs: () => ["jobs"] as const,
  job: (id: string) => ["jobs", id] as const,
  applicants: (jobId: string | undefined, search?: string, status?: string) =>
    [
      "applicants",
      { jobId: jobId ?? "all", search: search ?? "", status: status ?? "all" },
    ] as const,
  analytics: (jobId: string) => ["analytics", jobId] as const,
  myApplications: ["applications", "me"] as const,
  application: (id: string) => ["applications", id] as const,
  submission: (id: string) => ["submissions", id] as const,
  assessmentBySlug: (slug: string) => ["assessments", "slug", slug] as const,
  myCv: ["profile", "cv"] as const,
};

export const useMe = () =>
  useQuery({
    queryKey: queryKeys.me,
    queryFn: () => api.get<{ user: AuthUserDTO }>("/auth/me"),
    enabled: !!tokenStorage.getAccess(),
    retry: false,
  });

export const useLogin = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { email: string; password: string }) =>
      api.post<AuthResponse>("/auth/login", body, { auth: false }),
    onSuccess: (data) => {
      tokenStorage.setTokens(data.accessToken, data.refreshToken);
      qc.setQueryData(queryKeys.me, { user: data.user });
    },
  });
};

export const useRegister = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      email: string;
      password: string;
      name: string;
      role: "BUSINESS" | "CANDIDATE";
      companyName?: string;
    }) => api.post<AuthResponse>("/auth/register", body, { auth: false }),
    onSuccess: (data) => {
      tokenStorage.setTokens(data.accessToken, data.refreshToken);
      qc.setQueryData(queryKeys.me, { user: data.user });
    },
  });
};

export const useLogout = () => {
  const qc = useQueryClient();
  return () => {
    tokenStorage.clear();
    qc.clear();
  };
};

export const useJobs = () =>
  useQuery({
    queryKey: queryKeys.jobs(),
    queryFn: () => api.get<{ jobs: JobDTO[] }>("/jobs"),
  });

export const useJob = (id?: string) =>
  useQuery({
    queryKey: id ? queryKeys.job(id) : ["jobs", "none"],
    queryFn: () => api.get<{ job: JobDTO }>(`/jobs/${id}`),
    enabled: !!id,
  });

export const useCreateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: {
      title: string;
      description: string;
      skills: string[];
      deadline?: string | null;
      status?: "DRAFT" | "OPEN" | "CLOSED";
    }) => api.post<{ job: JobDTO }>("/jobs", body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.jobs() });
    },
  });
};

export const useUpdateJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      body,
    }: {
      id: string;
      body: {
        title?: string;
        description?: string;
        skills?: string[];
        deadline?: string | null;
        status?: "DRAFT" | "OPEN" | "CLOSED";
      };
    }) => api.patch<{ job: JobDTO }>(`/jobs/${id}`, body),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.jobs() });
      qc.invalidateQueries({ queryKey: queryKeys.job(vars.id) });
    },
  });
};

export const useDeleteJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/jobs/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.jobs() });
    },
  });
};

export const useJobAssessment = (jobId?: string) =>
  useQuery({
    queryKey: jobId ? ["jobs", jobId, "assessment"] : ["jobs", "none", "assessment"],
    queryFn: () => api.get<{ assessment: AssessmentDTO }>(`/jobs/${jobId}/assessment`),
    enabled: !!jobId,
    retry: false,
  });

export const useCreateAssessment = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      jobId,
      body,
    }: {
      jobId: string;
      body: {
        timeLimitMin: number;
        passingScore: number;
        randomize: boolean;
        questions: {
          type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "FILE_UPLOAD";
          text: string;
          points: number;
          required: boolean;
          options: string[];
          correctAnswer?: string | null;
          section?: string | null;
          order?: number;
        }[];
      };
    }) => api.post<{ assessment: AssessmentDTO }>(`/jobs/${jobId}/assessment`, body),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: queryKeys.jobs() });
      qc.invalidateQueries({ queryKey: queryKeys.job(vars.jobId) });
      qc.invalidateQueries({ queryKey: ["jobs", vars.jobId, "assessment"] });
    },
  });
};

export const useApplyToJob = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (jobId: string) =>
      api.post<{ application: { id: string; jobId: string; candidateId: string; status: string } }>(
        `/jobs/${jobId}/apply`
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.myApplications });
      qc.invalidateQueries({ queryKey: queryKeys.jobs() });
      qc.invalidateQueries({ queryKey: ["applicants"] });
    },
  });
};

export const useUpdateApplicationStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      status,
    }: {
      id: string;
      status: "APPROVED" | "REJECTED" | "INTERVIEW";
    }) =>
      api.patch<{ application: { id: string; status: string } }>(
        `/applications/${id}/status`,
        { status }
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["jobs"] });
      qc.invalidateQueries({ queryKey: queryKeys.myApplications });
      qc.invalidateQueries({ queryKey: ["applicants"] });
    },
  });
};

export const useOpenJobs = () =>
  useQuery({
    queryKey: ["jobs", "open"],
    queryFn: () => api.get<{ jobs: JobDTO[] }>("/jobs"),
    enabled: !!tokenStorage.getAccess(),
  });

export const useApplicants = (
  jobId?: string,
  filters: { search?: string; status?: "all" | "passed" | "failed" | "pending" } = {}
) =>
  useQuery({
    queryKey: queryKeys.applicants(jobId, filters.search, filters.status),
    queryFn: () => {
      const params = new URLSearchParams();
      if (jobId) params.set("jobId", jobId);
      if (filters.search) params.set("search", filters.search);
      if (filters.status && filters.status !== "all") params.set("status", filters.status);
      const qs = params.toString();
      return api.get<{ candidates: CandidateDTO[] }>(
        `/applicants${qs ? `?${qs}` : ""}`
      );
    },
    enabled: !!tokenStorage.getAccess(),
  });

export const useAnalytics = (jobId?: string) =>
  useQuery({
    queryKey: jobId ? queryKeys.analytics(jobId) : ["analytics", "none"],
    queryFn: () => api.get<AnalyticsDTO>(`/analytics/jobs/${jobId}`),
    enabled: !!jobId,
  });

export const useAssessmentBySlug = (slug?: string) =>
  useQuery({
    queryKey: slug ? queryKeys.assessmentBySlug(slug) : ["assessments", "slug", "none"],
    queryFn: () =>
      api.get<{ assessment: AssessmentDTO & { job: { id: string; title: string; company: { name: string } } } }>(
        `/assessments/slug/${slug}`
      ),
    enabled: !!slug,
  });

export const useMyApplications = () =>
  useQuery({
    queryKey: queryKeys.myApplications,
    queryFn: () =>
      api.get<{
        applications: {
          id: string;
          status: string;
          appliedAt: string;
          job: {
            id: string;
            title: string;
            company: { name: string };
            assessment?: { id: string } | null;
          };
          submission?: { id: string; status: string; score: number | null } | null;
        }[];
      }>("/applications"),
    enabled: !!tokenStorage.getAccess(),
  });

export const useStartSubmission = () =>
  useMutation({
    mutationFn: (applicationId: string) =>
      api.post<StartSubmissionResponse>(`/applications/${applicationId}/submission/start`),
  });

export const useSaveAnswer = (submissionId?: string) => {
  return useMutation({
    mutationFn: (body: { questionId: string; value: string }) =>
      api.patch<{ answer: unknown }>(`/submissions/${submissionId}/answers`, body),
  });
};

export const useSubmit = () =>
  useMutation({
    mutationFn: (submissionId: string) =>
      api.post<{ score: number; passed: boolean; sectionScores: { name: string; score: number; total: number }[] }>(
        `/submissions/${submissionId}/submit`
      ),
  });

export const useSubmission = (id?: string) =>
  useQuery({
    queryKey: id ? queryKeys.submission(id) : ["submissions", "none"],
    queryFn: () => api.get<{ submission: SubmissionDTO }>(`/submissions/${id}`),
    enabled: !!id,
  });

export const useUpdateProfile = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { name?: string; experience?: number; skills?: string[] }) =>
      api.patch<{ user: AuthUserDTO }>("/profile", body),
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.me, { user: data.user });
    },
  });
};

export const useMyCvInfo = (enabled = true) =>
  useQuery({
    queryKey: queryKeys.myCv,
    queryFn: () => api.get<{ cv: CvInfoDTO | null }>("/profile/cv/info"),
    enabled: enabled && !!tokenStorage.getAccess(),
  });

export const useUploadCv = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const fd = new FormData();
      fd.append("cv", file);
      return apiFormData<{ cv: CvInfoDTO }>("/profile/cv", fd);
    },
    onSuccess: (data) => {
      qc.setQueryData(queryKeys.myCv, { cv: data.cv });
      qc.invalidateQueries({ queryKey: ["jobs"] });
    },
  });
};

export const useDeleteCv = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete<void>("/profile/cv"),
    onSuccess: () => {
      qc.setQueryData(queryKeys.myCv, { cv: null });
    },
  });
};
