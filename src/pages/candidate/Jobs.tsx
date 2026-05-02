import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  useApplyToJob,
  useMyApplications,
  useOpenJobs,
} from "@/lib/api-hooks";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import UserMenu from "@/components/UserMenu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "@/hooks/use-toast";
import {
  ArrowLeft,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Inbox,
  Zap,
} from "lucide-react";

const formatDate = (iso: string | null) => {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return null;
  }
};

const Jobs = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const jobsQuery = useOpenJobs();
  const myAppsQuery = useMyApplications();
  const applyMutation = useApplyToJob();

  const appliedByJob = useMemo(() => {
    const map = new Map<string, { id: string; status: string }>();
    for (const a of myAppsQuery.data?.applications ?? []) {
      map.set(a.job.id, { id: a.id, status: a.status });
    }
    return map;
  }, [myAppsQuery.data]);

  const handleApply = async (jobId: string, hasAssessment: boolean) => {
    try {
      await applyMutation.mutateAsync(jobId);
      toast({
        title: "Application submitted",
        description: hasAssessment
          ? "Your assessment is ready to take."
          : "We'll let you know when there's an update.",
      });
      if (hasAssessment) {
        navigate("/candidate/assessment");
      } else {
        navigate("/candidate");
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not apply";
      toast({ title: "Apply failed", description: msg, variant: "destructive" });
    }
  };

  const jobs = jobsQuery.data?.jobs ?? [];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b border-border px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">SmartRecruit</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/candidate"
              className="text-sm text-muted-foreground hover:text-foreground hidden sm:inline-flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
            </Link>
            {user?.name && (
              <span className="text-sm text-muted-foreground hidden sm:inline">{user.name}</span>
            )}
            <UserMenu />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        <div className="mb-2 animate-fade-in">
          <h1 className="text-2xl font-bold text-foreground mb-1">Open jobs</h1>
          <p className="text-muted-foreground">
            Browse roles and apply with one click. You'll take any assessment after applying.
          </p>
        </div>

        {jobsQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full" />
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="stat-card text-center py-12 animate-fade-in">
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-6 h-6 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-1">No open jobs right now</h2>
            <p className="text-sm text-muted-foreground">
              Check back later as new roles are posted.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {jobs.map((job) => {
              const applied = appliedByJob.get(job.id);
              const deadline = formatDate(job.deadline);
              return (
                <div key={job.id} className="stat-card animate-fade-in">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                      <Briefcase className="w-6 h-6 text-primary-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-2">
                        <div>
                          <h2 className="text-lg font-semibold text-foreground">{job.title}</h2>
                          {job.company && (
                            <p className="text-sm text-muted-foreground">{job.company.name}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {job.assessment && (
                            <Badge variant="outline" className="text-xs gap-1">
                              <ClipboardList className="w-3 h-3" /> Assessment
                            </Badge>
                          )}
                          {deadline && (
                            <span className="text-xs text-muted-foreground inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> {deadline}
                            </span>
                          )}
                        </div>
                      </div>

                      {job.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                          {job.description}
                        </p>
                      )}

                      {job.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {job.skills.map((s) => (
                            <Badge key={s} variant="secondary" className="text-xs">
                              {s}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="flex justify-end">
                        {applied ? (
                          <Button variant="outline" disabled className="gap-1.5">
                            <CheckCircle2 className="w-4 h-4" /> Applied
                          </Button>
                        ) : (
                          <Button
                            onClick={() => handleApply(job.id, !!job.assessment)}
                            disabled={applyMutation.isPending}
                          >
                            {applyMutation.isPending ? "Applying..." : "Apply"}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Jobs;
