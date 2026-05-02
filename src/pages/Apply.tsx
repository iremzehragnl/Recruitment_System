import { useEffect, useRef } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  useApplyToJob,
  useAssessmentBySlug,
  useMyApplications,
} from "@/lib/api-hooks";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  Clock,
  Target,
  Zap,
} from "lucide-react";

const Apply = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated, isLoading } = useAuth();
  const assessmentQuery = useAssessmentBySlug(slug);
  const myAppsQuery = useMyApplications();
  const applyMutation = useApplyToJob();

  const assessment = assessmentQuery.data?.assessment;
  const job = assessment?.job;
  const alreadyApplied =
    !!job &&
    (myAppsQuery.data?.applications ?? []).some((a) => a.job.id === job.id);

  // Auto-apply once authenticated as a candidate, if not yet applied.
  const triedAutoApplyRef = useRef(false);
  useEffect(() => {
    if (
      !triedAutoApplyRef.current &&
      isAuthenticated &&
      user?.role === "CANDIDATE" &&
      job &&
      !alreadyApplied &&
      !myAppsQuery.isLoading
    ) {
      triedAutoApplyRef.current = true;
      applyMutation
        .mutateAsync(job.id)
        .then(() => {
          toast({ title: "Application submitted" });
          // Only send candidates to the assessment flow when this job has one.
          navigate(assessment ? "/candidate/assessment" : "/candidate", { replace: true });
        })
        .catch((err) => {
          const msg = err instanceof ApiError ? err.message : "Could not apply";
          toast({ title: "Apply failed", description: msg, variant: "destructive" });
        });
    }
  }, [
    isAuthenticated,
    user?.role,
    job?.id,
    alreadyApplied,
    myAppsQuery.isLoading,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  if (
    !isLoading &&
    isAuthenticated &&
    user?.role === "CANDIDATE" &&
    alreadyApplied &&
    !assessmentQuery.isLoading
  ) {
    return <Navigate to={assessment ? "/candidate/assessment" : "/candidate"} replace />;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-card border-b border-border px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">SmartRecruit</span>
          </Link>
          {isAuthenticated ? (
            <Link
              to={user?.role === "BUSINESS" ? "/business" : "/candidate"}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Go to dashboard
            </Link>
          ) : (
            <Link
              to="/login"
              state={{ from: location.pathname }}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              Sign in
            </Link>
          )}
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-10">
        {assessmentQuery.isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : !assessment || !job ? (
          <div className="stat-card text-center py-12">
            <p className="font-semibold text-foreground mb-2">Link not found</p>
            <p className="text-sm text-muted-foreground mb-4">
              This application link is invalid or has been removed.
            </p>
            <Link to="/">
              <Button variant="outline">Go home</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="stat-card animate-fade-in">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
                  <Briefcase className="w-6 h-6 text-primary-foreground" />
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-foreground">{job.title}</h1>
                  <p className="text-sm text-muted-foreground">{job.company.name}</p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Badge variant="outline" className="justify-center py-2 gap-1.5">
                  <ClipboardList className="w-3.5 h-3.5" />
                  {assessment.questions?.length ?? 0} questions
                </Badge>
                <Badge variant="outline" className="justify-center py-2 gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  {assessment.timeLimitMin} min limit
                </Badge>
                <Badge variant="outline" className="justify-center py-2 gap-1.5">
                  <Target className="w-3.5 h-3.5" />
                  {assessment.passingScore}% to pass
                </Badge>
              </div>
            </div>

            {/* Action card depends on auth state */}
            {isLoading ? (
              <Skeleton className="h-24 w-full" />
            ) : !isAuthenticated ? (
              <div className="stat-card animate-fade-in">
                <h2 className="font-semibold text-foreground mb-1">Apply for this role</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Sign in or create a candidate account to submit your application and start the
                  assessment.
                </p>
                <div className="flex gap-3">
                  <Link to="/login" state={{ from: location.pathname }} className="flex-1">
                    <Button className="w-full gap-2">
                      Sign in to apply <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <Link to="/signup" state={{ from: location.pathname }} className="flex-1">
                    <Button variant="outline" className="w-full">
                      Create account
                    </Button>
                  </Link>
                </div>
              </div>
            ) : user?.role === "BUSINESS" ? (
              <div className="stat-card animate-fade-in">
                <h2 className="font-semibold text-foreground mb-1">You're signed in as a business</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Only candidate accounts can apply. Open this job in your dashboard or share the
                  link with candidates.
                </p>
                <Link to="/business/jobs">
                  <Button>Open in dashboard</Button>
                </Link>
              </div>
            ) : (
              <div className="stat-card animate-fade-in flex items-center gap-3">
                <CheckCircle2 className="w-5 h-5 text-success" />
                <div className="flex-1">
                  <p className="font-medium text-foreground">Submitting your application…</p>
                  <p className="text-xs text-muted-foreground">
                    You&apos;ll be redirected in a moment.
                  </p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default Apply;
