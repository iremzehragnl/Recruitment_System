import { useMyApplications, useMyCvInfo } from "@/lib/api-hooks";
import { useAuth } from "@/lib/auth-context";
import UserMenu from "@/components/UserMenu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  Zap,
  ArrowRight,
  Briefcase,
  Inbox,
  FileWarning,
  Search,
} from "lucide-react";

const statusToBadge = (s: string): { label: string; cls: string } => {
  switch (s) {
    case "PASSED":
    case "APPROVED":
      return { label: "Passed", cls: "bg-success/10 text-success" };
    case "FAILED":
    case "REJECTED":
      return { label: "Did not pass", cls: "bg-destructive/10 text-destructive" };
    case "INTERVIEW":
      return { label: "Interview", cls: "bg-primary/10 text-primary" };
    default:
      return { label: "Pending", cls: "bg-warning/10 text-warning" };
  }
};

const CandidateDashboard = () => {
  const { user } = useAuth();
  const myApps = useMyApplications();
  const cvQuery = useMyCvInfo(true);
  const applications = myApps.data?.applications ?? [];
  const activeApp = applications[0];
  const firstName = user?.name?.split(" ")[0] ?? "there";
  const needsCv = !cvQuery.data?.cv;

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
            <Link to="/profile" className="text-sm text-muted-foreground hover:text-foreground hidden sm:inline">
              {user?.name}
            </Link>
            <UserMenu />
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
        <div className="mb-4 animate-fade-in flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground mb-1">
              Welcome back, {firstName} 👋
            </h1>
            <p className="text-muted-foreground">Here's your application status</p>
          </div>
          <Link to="/candidate/jobs">
            <Button variant="outline" className="gap-2">
              <Search className="w-4 h-4" /> Browse jobs
            </Button>
          </Link>
        </div>

        {needsCv && (
          <div className="stat-card flex items-start gap-3 animate-fade-in border-warning/40">
            <div className="w-9 h-9 rounded-lg bg-warning/10 flex items-center justify-center shrink-0">
              <FileWarning className="w-5 h-5 text-warning" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground">Complete your profile</p>
              <p className="text-sm text-muted-foreground">
                Upload your CV so recruiters can review your experience.
              </p>
            </div>
            <Link to="/profile">
              <Button size="sm">Upload CV</Button>
            </Link>
          </div>
        )}

        {myApps.isLoading ? (
          <div className="stat-card h-40 animate-pulse" />
        ) : !activeApp ? (
          <div className="stat-card text-center py-12 animate-fade-in">
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Inbox className="w-6 h-6 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-1">No applications yet</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Browse open jobs and apply to start your first assessment.
            </p>
            <div className="flex items-center justify-center gap-2">
              <Link to="/candidate/jobs">
                <Button className="gap-2">
                  <Search className="w-4 h-4" /> Browse jobs
                </Button>
              </Link>
              <Link to="/profile">
                <Button variant="outline">Update profile</Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="stat-card animate-fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                <Briefcase className="w-6 h-6 text-primary-foreground" />
              </div>
              <div className="flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div>
                    <h2 className="text-lg font-semibold text-foreground">{activeApp.job.title}</h2>
                    <p className="text-sm text-muted-foreground">{activeApp.job.company.name}</p>
                  </div>
                  <Badge className={`${statusToBadge(activeApp.status).cls} border-0 w-fit`}>
                    {statusToBadge(activeApp.status).label}
                  </Badge>
                </div>

                {activeApp.submission?.score != null && (
                  <p className="text-sm text-muted-foreground mb-4">
                    Score: <span className="font-semibold text-foreground">{activeApp.submission.score}%</span>
                  </p>
                )}

                <div className="flex flex-wrap gap-3 items-center">
                  {activeApp.job.assessment && activeApp.submission?.status !== "GRADED" && (
                    <Link to="/candidate/assessment">
                      <Button className="gap-2">
                        {activeApp.submission?.status === "IN_PROGRESS"
                          ? "Resume Assessment"
                          : "Start Assessment"}{" "}
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  )}
                  {!activeApp.job.assessment && (
                    <span className="text-xs text-muted-foreground">
                      No assessment for this role — your application is awaiting review.
                    </span>
                  )}
                  {activeApp.job.assessment && (
                    <Link to="/candidate/results">
                      <Button variant="outline" className="gap-2">
                        View Results
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {applications.length > 1 && (
          <div className="stat-card animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <h3 className="text-sm font-medium text-muted-foreground mb-3">All applications</h3>
            <div className="space-y-2">
              {applications.slice(1).map((a) => (
                <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/40">
                  <div>
                    <p className="text-sm font-medium text-foreground">{a.job.title}</p>
                    <p className="text-xs text-muted-foreground">{a.job.company.name}</p>
                  </div>
                  <Badge className={`${statusToBadge(a.status).cls} border-0 text-xs`}>
                    {statusToBadge(a.status).label}
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CandidateDashboard;
