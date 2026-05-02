import { useMyApplications, useSubmission } from "@/lib/api-hooks";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Award, BarChart3, ArrowLeft, Inbox, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";

const Results = () => {
  const myApps = useMyApplications();
  const firstApp = myApps.data?.applications?.[0];
  const submissionId = firstApp?.submission?.id;
  const submissionQuery = useSubmission(submissionId);
  const submission = submissionQuery.data?.submission;

  if (myApps.isLoading || submissionQuery.isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="w-4 h-4 animate-spin" /> Loading results...
        </div>
      </div>
    );
  }

  if (!firstApp || !submission) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="stat-card max-w-md text-center">
          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Inbox className="w-6 h-6 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-1">No results yet</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Complete an assessment to see your results here.
          </p>
          <Link to="/candidate">
            <Button variant="outline">Back to dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const graded = submission.status === "GRADED";
  const score = submission.score ?? 0;
  const jobTitle = firstApp.job.title;
  const passed = firstApp.status === "PASSED" || firstApp.status === "APPROVED";
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;
  const sections = submission.sectionScores ?? [];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link to="/candidate" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        {!graded ? (
          <div className="stat-card text-center py-10 animate-fade-in">
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-6 h-6 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-semibold text-foreground mb-1">Your submission is being reviewed</h2>
            <p className="text-sm text-muted-foreground">
              Results will appear here once your assessment has been graded.
            </p>
          </div>
        ) : (
          <>
            <div className="stat-card text-center py-10 animate-fade-in">
              <div className="relative w-32 h-32 mx-auto mb-6">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    fill="none"
                    stroke={passed ? "hsl(var(--success))" : "hsl(var(--destructive))"}
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    className="animate-score-fill"
                    style={{ "--score-offset": offset } as React.CSSProperties}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold text-foreground">{score}%</span>
                </div>
              </div>

              <div className="inline-flex items-center gap-2 mb-3">
                {passed ? (
                  <Badge className="bg-success/10 text-success border-0 text-sm px-4 py-1.5">
                    <CheckCircle2 className="w-4 h-4 mr-1.5" /> Passed to Interview Round
                  </Badge>
                ) : (
                  <Badge className="bg-destructive/10 text-destructive border-0 text-sm px-4 py-1.5">
                    Did Not Pass
                  </Badge>
                )}
              </div>

              <p className="text-sm text-muted-foreground">{jobTitle}</p>
            </div>

            {firstApp.status === "APPROVED" && (
              <div className="stat-card flex items-center gap-4 mt-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
                <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center shrink-0">
                  <Award className="w-6 h-6 text-warning" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Approved</p>
                  <p className="text-sm text-muted-foreground">The hiring team has advanced your application.</p>
                </div>
              </div>
            )}

            {sections.length > 0 && (
              <div className="stat-card mt-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
                <div className="flex items-center gap-2 mb-4">
                  <BarChart3 className="w-4 h-4 text-primary" />
                  <h3 className="font-semibold text-foreground">Section Breakdown</h3>
                </div>
                <div className="space-y-4">
                  {sections.map((s) => (
                    <div key={s.name}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="text-muted-foreground">{s.name}</span>
                        <span className="font-medium text-foreground">
                          {s.score}/{s.total} ({s.total > 0 ? Math.round((s.score / s.total) * 100) : 0}%)
                        </span>
                      </div>
                      <Progress value={s.total > 0 ? (s.score / s.total) * 100 : 0} className="h-2.5" />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Results;
