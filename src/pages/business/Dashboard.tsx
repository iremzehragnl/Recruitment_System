import {
  Briefcase,
  Users,
  TrendingUp,
  CheckCircle2,
  ArrowUpRight,
  Inbox,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { useJobs, useApplicants } from "@/lib/api-hooks";
import { Skeleton } from "@/components/ui/skeleton";

const BusinessDashboard = () => {
  const jobsQuery = useJobs();
  const jobs = jobsQuery.data?.jobs ?? [];
  const firstJob = jobs[0];
  const applicantsQuery = useApplicants();
  const candidates = applicantsQuery.data?.candidates ?? [];

  const scored = candidates.filter((c) => c.status !== "pending");
  const passedCount = candidates.filter((c) => c.status === "passed").length;
  const avgScore =
    scored.length > 0
      ? Math.round(scored.reduce((s, c) => s + c.score, 0) / scored.length)
      : 0;
  const passRate =
    scored.length > 0 ? Math.round((passedCount / scored.length) * 100) : 0;

  const stats = [
    { label: "Jobs Posted", value: String(jobs.length), icon: Briefcase, change: "" },
    {
      label: "Total Applicants",
      value: String(candidates.length),
      icon: Users,
      change: candidates.length > 0 ? "across all jobs" : "",
    },
    { label: "Average Score", value: `${avgScore}%`, icon: TrendingUp, change: "" },
    {
      label: "Candidates Passed",
      value: String(passedCount),
      icon: CheckCircle2,
      change: scored.length > 0 ? `${passRate}% pass rate` : "",
    },
  ];

  const isLoading = jobsQuery.isLoading || applicantsQuery.isLoading;

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isLoading
          ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)
          : stats.map((stat, i) => (
              <div
                key={stat.label}
                className="stat-card animate-fade-in"
                style={{ animationDelay: `${i * 0.05}s` }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <stat.icon className="w-4 h-4 text-primary" />
                </div>
                <p className="text-2xl font-bold text-foreground">{stat.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
              </div>
            ))}
      </div>

      {/* Active Job */}
      <div className="stat-card animate-fade-in" style={{ animationDelay: "0.2s" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Active Job Listing</h2>
          <div className="flex items-center gap-3">
            <Link to="/business/jobs" className="text-sm text-primary hover:underline flex items-center gap-1">
              View All <ArrowUpRight className="w-3 h-3" />
            </Link>
            <Link to="/business/create-job" className="text-sm text-primary hover:underline flex items-center gap-1">
              Create New <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
        {isLoading ? (
          <Skeleton className="h-20 w-full" />
        ) : !firstJob ? (
          <EmptyState
            title="No jobs yet"
            description="Start by creating your first job posting."
            action={
              <Link to="/business/create-job">
                <span className="text-sm text-primary hover:underline">Create a job</span>
              </Link>
            }
          />
        ) : (
          <Link
            to={`/business/applicants?jobId=${firstJob.id}`}
            className="block p-4 rounded-lg bg-accent/50 border border-border/50 hover:border-primary/40 transition-colors"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-foreground">{firstJob.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {firstJob.company?.name ?? ""} · Deadline:{" "}
                  {firstJob.deadline ? firstJob.deadline.slice(0, 10) : "—"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {firstJob.assessment ? (
                  <Badge variant="secondary" className="bg-accent text-accent-foreground">
                    {firstJob.assessment.passingScore}% to Pass
                  </Badge>
                ) : (
                  <Badge variant="outline">No assessment</Badge>
                )}
                <Badge variant="secondary" className="bg-accent text-accent-foreground">
                  {firstJob._count?.applications ?? 0} applicants
                </Badge>
              </div>
            </div>
          </Link>
        )}
      </div>

      {/* Recent Applicants */}
      <div className="stat-card animate-fade-in" style={{ animationDelay: "0.3s" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Applicants</h2>
          <Link to="/business/applicants" className="text-sm text-primary hover:underline flex items-center gap-1">
            View All <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        {applicantsQuery.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        ) : candidates.length === 0 ? (
          <EmptyState
            title="No applicants yet"
            description={
              jobs.length > 0
                ? "Share your job link to start receiving applications."
                : "Create a job to receive applications."
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Name</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden sm:table-cell">Email</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Score</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden md:table-cell">AI Match</th>
                </tr>
              </thead>
              <tbody>
                {candidates.slice(0, 5).map((c) => (
                  <tr key={c.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                          {c.avatar}
                        </div>
                        <div>
                          <span className="font-medium text-foreground">{c.name}</span>
                          {c.jobTitle && (
                            <p className="text-xs text-muted-foreground">{c.jobTitle}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-muted-foreground hidden sm:table-cell">{c.email}</td>
                    <td className="py-3 px-2">
                      <span className="font-semibold text-foreground">
                        {c.status === "pending" ? "—" : `${c.score}%`}
                      </span>
                    </td>
                    <td className="py-3 px-2">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-3 px-2 hidden md:table-cell">
                      <AiMatchBadge match={c.aiMatch} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

const EmptyState = ({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
}) => (
  <div className="text-center py-8">
    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mx-auto mb-3">
      <Inbox className="w-5 h-5 text-muted-foreground" />
    </div>
    <p className="font-medium text-foreground mb-1">{title}</p>
    <p className="text-sm text-muted-foreground mb-2">{description}</p>
    {action}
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

export default BusinessDashboard;
