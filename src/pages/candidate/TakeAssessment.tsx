import { useState, useEffect, useCallback } from "react";
import { useMyApplications, useStartSubmission, useSaveAnswer, useSubmit } from "@/lib/api-hooks";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Clock, ChevronLeft, ChevronRight, Save, AlertTriangle, Inbox } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const TakeAssessment = () => {
  const navigate = useNavigate();
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [saved, setSaved] = useState(true);

  const myApps = useMyApplications();
  const applications = myApps.data?.applications ?? [];
  const assessableApps = applications.filter((a) => !!a.job.assessment);
  const activeApp =
    assessableApps.find((a) => a.submission?.status !== "GRADED") ?? assessableApps[0];
  const startMutation = useStartSubmission();
  const [session, setSession] = useState<Awaited<ReturnType<typeof startMutation.mutateAsync>> | null>(null);
  const [startError, setStartError] = useState<string | null>(null);

  useEffect(() => {
    if (activeApp && !session && !startMutation.isPending) {
      startMutation
        .mutateAsync(activeApp.id)
        .then(setSession)
        .catch((err: Error) => setStartError(err.message));
    }
  }, [activeApp, session, startMutation]);

  const questions = session
    ? session.questions.map((q) => ({
        id: q.id,
        type: q.type.toLowerCase().replace("_", "-") as "multiple-choice" | "true-false" | "short-answer" | "file-upload",
        text: q.text,
        points: q.points,
        options: q.options.length > 0 ? q.options : undefined,
      }))
    : [];

  const job = session
    ? {
        title: activeApp?.job.title ?? "Assessment",
        company: activeApp?.job.company.name ?? "",
        timeLimit: session.assessment.timeLimitMin,
        passingScore: session.assessment.passingScore,
      }
    : null;

  const [timeLeft, setTimeLeft] = useState(0);
  useEffect(() => {
    if (session) setTimeLeft(session.assessment.timeLimitMin * 60);
  }, [session]);

  const saveAnswerMutation = useSaveAnswer(session?.submission.id);
  const submitMutation = useSubmit();

  const question = questions[currentQ];
  const progress = questions.length > 0 ? ((currentQ + 1) / questions.length) * 100 : 0;

  useEffect(() => {
    if (!session) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 0) {
          clearInterval(timer);
          navigate("/candidate/results");
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [navigate, session]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const setAnswer = useCallback(
    (value: string) => {
      if (!question) return;
      setAnswers((a) => ({ ...a, [question.id]: value }));
      setSaved(false);
      if (session) {
        saveAnswerMutation
          .mutateAsync({ questionId: question.id, value })
          .then(() => setSaved(true))
          .catch(() => setSaved(true));
      }
    },
    [question, session, saveAnswerMutation]
  );

  const handleSubmit = async () => {
    if (session) {
      try {
        await submitMutation.mutateAsync(session.submission.id);
      } catch {
        // continue to results regardless; real errors surface on the results page
      }
    }
    navigate("/candidate/results");
  };

  if (myApps.isLoading || startMutation.isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-sm text-muted-foreground">Loading assessment...</div>
      </div>
    );
  }

  if (!activeApp) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="stat-card max-w-md text-center">
          <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
            <Inbox className="w-6 h-6 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-1">No assessment assigned</h2>
          <p className="text-sm text-muted-foreground mb-4">
            Once you apply to a job and have an active application, the assessment will appear here.
          </p>
          <Link to="/candidate">
            <Button variant="outline">Back to dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (startError || !session || !job || !question) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="stat-card max-w-md text-center">
          <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-1">Unable to start assessment</h2>
          <p className="text-sm text-muted-foreground mb-4">
            {startError ?? "Please try again in a moment."}
          </p>
          <Link to="/candidate">
            <Button variant="outline">Back to dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isUrgent = timeLeft < 300;

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="sticky top-0 z-30 bg-card border-b border-border px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-sm font-semibold text-foreground">{job.title} Assessment</h1>
            <p className="text-xs text-muted-foreground">{job.company}</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-sm">
              <Save className={`w-3.5 h-3.5 ${saved ? "text-success" : "text-warning"}`} />
              <span className="text-xs text-muted-foreground hidden sm:inline">
                {saved ? "Saved" : "Saving..."}
              </span>
            </div>
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium ${
                isUrgent ? "bg-destructive/10 text-destructive" : "bg-muted text-foreground"
              }`}
            >
              <Clock className="w-4 h-4" />
              {formatTime(timeLeft)}
            </div>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div className="max-w-3xl mx-auto px-4 pt-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>Question {currentQ + 1} of {questions.length}</span>
          <span>{Math.round(progress)}% complete</span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      {/* Question */}
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="stat-card animate-fade-in" key={question.id}>
          <div className="flex items-start justify-between mb-1">
            <span className="text-xs text-muted-foreground uppercase tracking-wider">{question.type.replace("-", " ")}</span>
            <span className="text-xs font-medium text-primary">{question.points} pts</span>
          </div>
          <h2 className="text-lg font-semibold text-foreground mb-6">{question.text}</h2>

          {question.options ? (
            <div className="space-y-2.5">
              {question.options.map((opt) => (
                <button
                  key={opt}
                  onClick={() => setAnswer(opt)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all text-sm font-medium ${
                    answers[question.id] === opt
                      ? "border-primary bg-accent text-foreground"
                      : "border-border hover:border-primary/30 text-foreground hover:bg-muted/30"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <Textarea
              placeholder="Type your answer..."
              value={answers[question.id] || ""}
              onChange={(e) => setAnswer(e.target.value)}
              rows={4}
            />
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-6">
          <Button
            variant="outline"
            onClick={() => setCurrentQ((c) => c - 1)}
            disabled={currentQ === 0}
            className="gap-1.5"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </Button>

          {currentQ === questions.length - 1 ? (
            <Button onClick={() => setShowConfirm(true)} className="gap-1.5">
              Submit Assessment
            </Button>
          ) : (
            <Button onClick={() => setCurrentQ((c) => c + 1)} className="gap-1.5">
              Next <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Confirm Dialog */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-warning" />
              Submit Assessment?
            </AlertDialogTitle>
            <AlertDialogDescription>
              You have answered {Object.keys(answers).length} of {questions.length} questions.
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Review Answers</AlertDialogCancel>
            <AlertDialogAction onClick={handleSubmit}>Submit</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default TakeAssessment;
