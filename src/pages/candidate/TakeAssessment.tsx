import { useState, useEffect, useCallback } from "react";
import { assessmentQuestions, job } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Clock, ChevronLeft, ChevronRight, Save, AlertTriangle } from "lucide-react";
import { useNavigate } from "react-router-dom";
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
  const [timeLeft, setTimeLeft] = useState(job.timeLimit * 60);
  const [showConfirm, setShowConfirm] = useState(false);
  const [saved, setSaved] = useState(true);

  const question = assessmentQuestions[currentQ];
  const progress = ((currentQ + 1) / assessmentQuestions.length) * 100;

  useEffect(() => {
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
  }, [navigate]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const setAnswer = useCallback(
    (value: string) => {
      setAnswers((a) => ({ ...a, [question.id]: value }));
      setSaved(false);
      setTimeout(() => setSaved(true), 800);
    },
    [question.id]
  );

  const handleSubmit = () => {
    navigate("/candidate/results");
  };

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
          <span>Question {currentQ + 1} of {assessmentQuestions.length}</span>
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

          {currentQ === assessmentQuestions.length - 1 ? (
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
              You have answered {Object.keys(answers).length} of {assessmentQuestions.length} questions.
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
