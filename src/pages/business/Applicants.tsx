import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useApplicants, useJobs, useUpdateApplicationStatus } from "@/lib/api-hooks";
import { apiFetchBlob, ApiError } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Search,
  Filter,
  Eye,
  Download,
  CheckCircle,
  XCircle,
  Calendar,
  FileText,
  Inbox,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import type { CandidateDTO } from "@/lib/api-types";

const Applicants = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchParams, setSearchParams] = useSearchParams();
  const jobsQuery = useJobs();
  const jobs = jobsQuery.data?.jobs ?? [];
  const jobIdFromUrl = searchParams.get("jobId") ?? "";
  const activeJobId =
    jobIdFromUrl && jobs.some((j) => j.id === jobIdFromUrl) ? jobIdFromUrl : "";

  const setActiveJob = (id: string) =>
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (id) next.set("jobId", id);
        else next.delete("jobId");
        return next;
      },
      { replace: true }
    );

  const applicantsQuery = useApplicants(activeJobId || undefined, {
    search,
    status: statusFilter as "all" | "passed" | "failed" | "pending",
  });
  const candidates: CandidateDTO[] = applicantsQuery.data?.candidates ?? [];
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateDTO | null>(null);
  const updateStatus = useUpdateApplicationStatus();

  const decideApplicant = async (
    applicationId: string,
    status: "APPROVED" | "REJECTED" | "INTERVIEW"
  ) => {
    try {
      await updateStatus.mutateAsync({ id: applicationId, status });
      toast({
        title:
          status === "APPROVED"
            ? "Candidate approved"
            : status === "REJECTED"
              ? "Candidate rejected"
              : "Interview scheduled",
      });
      setSelectedCandidate(null);
      applicantsQuery.refetch();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not update applicant";
      toast({ title: "Update failed", description: msg, variant: "destructive" });
    }
  };

  const downloadCv = async (candidateId: string, name: string) => {
    try {
      const blob = await apiFetchBlob(`/candidates/${candidateId}/cv`);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${name.replace(/\s+/g, "_")}_cv.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not download CV";
      toast({ title: "Download failed", description: msg, variant: "destructive" });
    }
  };

  const previewCv = async (candidateId: string) => {
    try {
      const blob = await apiFetchBlob(`/candidates/${candidateId}/cv`);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not open CV";
      toast({ title: "Preview failed", description: msg, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="stat-card">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search candidates..."
                className="pl-9"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            {jobs.length > 0 && (
              <select
                value={activeJobId}
                onChange={(e) => setActiveJob(e.target.value)}
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              >
                <option value="">All jobs</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.title}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            {["all", "passed", "failed", "pending"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  statusFilter === s
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="stat-card overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">
            All Applicants ({candidates.length})
          </h2>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export
          </Button>
        </div>

        {applicantsQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <EmptyState
            title="No jobs yet"
            description="Create a job to start receiving applications."
          />
        ) : candidates.length === 0 ? (
          <EmptyState
            title="No applicants"
            description="Once candidates apply, they'll show up here."
          />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">Candidate</th>
                {!activeJobId && (
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden lg:table-cell">
                    Job
                  </th>
                )}
                <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden md:table-cell">Email</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">Score</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden lg:table-cell">AI Match</th>
                <th className="text-right py-3 px-2 font-medium text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((c) => (
                <tr key={c.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                        {c.avatar}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{c.name}</p>
                        <p className="text-xs text-muted-foreground md:hidden">{c.email}</p>
                        {!activeJobId && c.jobTitle && (
                          <p className="text-xs text-muted-foreground lg:hidden">{c.jobTitle}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  {!activeJobId && (
                    <td className="py-3 px-2 text-muted-foreground hidden lg:table-cell">
                      {c.jobTitle ?? "—"}
                    </td>
                  )}
                  <td className="py-3 px-2 text-muted-foreground hidden md:table-cell">{c.email}</td>
                  <td className="py-3 px-2 font-semibold text-foreground">
                    {c.status === "pending" ? "—" : `${c.score}%`}
                  </td>
                  <td className="py-3 px-2">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="py-3 px-2 hidden lg:table-cell">
                    <AiMatchBadge match={c.aiMatch} />
                  </td>
                  <td className="py-3 px-2 text-right">
                    <div className="inline-flex items-center gap-1">
                      {c.hasCv && (
                        <Button
                          variant="ghost"
                          size="sm"
                          title="Download CV"
                          onClick={() => downloadCv(c.candidateId, c.name)}
                        >
                          <FileText className="w-4 h-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => setSelectedCandidate(c)}>
                        <Eye className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedCandidate} onOpenChange={() => setSelectedCandidate(null)}>
        <DialogContent className="max-w-lg">
          {selectedCandidate && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">
                    {selectedCandidate.avatar}
                  </div>
                  <div>
                    <span>{selectedCandidate.name}</span>
                    <p className="text-sm font-normal text-muted-foreground">{selectedCandidate.email}</p>
                  </div>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 mt-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <StatusBadge status={selectedCandidate.status} />
                  <AiMatchBadge match={selectedCandidate.aiMatch} />
                  <span className="text-xs text-muted-foreground">Applied: {selectedCandidate.appliedDate}</span>
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground mb-1">Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCandidate.skills.length === 0 ? (
                      <span className="text-xs text-muted-foreground">No skills listed</span>
                    ) : (
                      selectedCandidate.skills.map((s) => (
                        <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground mb-1">Experience: {selectedCandidate.experience} years</p>
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground mb-2">CV / Resume</p>
                  {selectedCandidate.hasCv ? (
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5"
                        onClick={() => previewCv(selectedCandidate.candidateId)}
                      >
                        <Eye className="w-4 h-4" /> Preview
                      </Button>
                      <Button
                        size="sm"
                        className="gap-1.5"
                        onClick={() => downloadCv(selectedCandidate.candidateId, selectedCandidate.name)}
                      >
                        <Download className="w-4 h-4" /> Download CV
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">This candidate has not uploaded a CV.</p>
                  )}
                </div>

                {selectedCandidate.sectionScores.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-foreground mb-3">Section Scores</p>
                    <div className="space-y-3">
                      {selectedCandidate.sectionScores.map((s) => (
                        <div key={s.name}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">{s.name}</span>
                            <span className="font-medium text-foreground">{s.score}/{s.total}</span>
                          </div>
                          <Progress value={(s.score / s.total) * 100} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCandidate.status !== "pending" && (
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <p className="text-3xl font-bold text-foreground">{selectedCandidate.score}%</p>
                    <p className="text-sm text-muted-foreground">Overall Score</p>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button
                    className="flex-1 gap-1.5"
                    size="sm"
                    onClick={() => decideApplicant(selectedCandidate.id, "APPROVED")}
                    disabled={updateStatus.isPending}
                  >
                    <CheckCircle className="w-3.5 h-3.5" /> Approve
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 gap-1.5"
                    size="sm"
                    onClick={() => decideApplicant(selectedCandidate.id, "INTERVIEW")}
                    disabled={updateStatus.isPending}
                  >
                    <Calendar className="w-3.5 h-3.5" /> Interview
                  </Button>
                  <Button
                    variant="destructive"
                    className="flex-1 gap-1.5"
                    size="sm"
                    onClick={() => decideApplicant(selectedCandidate.id, "REJECTED")}
                    disabled={updateStatus.isPending}
                  >
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const EmptyState = ({ title, description }: { title: string; description: string }) => (
  <div className="text-center py-12">
    <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
      <Inbox className="w-6 h-6 text-muted-foreground" />
    </div>
    <p className="font-semibold text-foreground mb-1">{title}</p>
    <p className="text-sm text-muted-foreground">{description}</p>
  </div>
);

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    passed: "bg-success/10 text-success",
    failed: "bg-destructive/10 text-destructive",
    pending: "bg-warning/10 text-warning",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
};

const AiMatchBadge = ({ match }: { match: string }) => {
  const styles: Record<string, string> = {
    "Strong Fit": "bg-success/10 text-success",
    "Moderate Fit": "bg-warning/10 text-warning",
    "Low Fit": "bg-destructive/10 text-destructive",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[match]}`}>
      {match}
    </span>
  );
};

export default Applicants;
