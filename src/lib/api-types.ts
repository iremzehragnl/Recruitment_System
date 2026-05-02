export type AiMatch = "Strong Fit" | "Moderate Fit" | "Low Fit";

export interface SectionScore {
  name: string;
  score: number;
  total: number;
}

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
  jobTitle?: string;
}

export interface CvInfoDTO {
  filename: string;
  mimeType: string;
  size: number;
  updatedAt: string;
}

export interface JobDTO {
  id: string;
  title: string;
  description: string;
  skills: string[];
  deadline: string | null;
  status: "DRAFT" | "OPEN" | "CLOSED";
  companyId: string;
  company?: { id: string; name: string; logo: string | null };
  assessment?: Pick<
    AssessmentDTO,
    "id" | "timeLimitMin" | "passingScore" | "shareSlug"
  > | null;
  _count?: { applications: number };
  createdAt: string;
}

export interface QuestionDTO {
  id: string;
  type: "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "FILE_UPLOAD";
  text: string;
  points: number;
  required: boolean;
  options: string[];
  correctAnswer?: string | null;
  order: number;
  section?: string | null;
}

export interface AssessmentDTO {
  id: string;
  jobId: string;
  timeLimitMin: number;
  passingScore: number;
  randomize: boolean;
  shareSlug: string;
  questions?: QuestionDTO[];
}

export interface AnalyticsDTO {
  scoreDistribution: { range: string; count: number }[];
  passFail: { passed: number; failed: number };
  questionAverages: { question: string; average: number }[];
  topCandidates: CandidateDTO[];
}

export interface AuthUserDTO {
  id: string;
  email: string;
  role: "BUSINESS" | "CANDIDATE" | "ADMIN";
  companyId: string | null;
  name: string;
  avatar: string | null;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUserDTO;
}

export interface SubmissionDTO {
  id: string;
  applicationId: string;
  status: "IN_PROGRESS" | "SUBMITTED" | "GRADED";
  startedAt: string;
  submittedAt: string | null;
  score: number | null;
  sectionScores: SectionScore[] | null;
  answers?: { id: string; questionId: string; value: string; isCorrect: boolean | null; awarded: number | null }[];
}

export interface StartSubmissionResponse {
  submission: SubmissionDTO;
  assessment: Pick<AssessmentDTO, "id" | "timeLimitMin" | "passingScore" | "randomize">;
  questions: QuestionDTO[];
}
