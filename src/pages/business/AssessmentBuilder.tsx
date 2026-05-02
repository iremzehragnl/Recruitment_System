import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  Plus,
  Trash2,
  GripVertical,
  Copy,
  Link as LinkIcon,
  Shuffle,
  ArrowLeft,
  ClipboardList,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  useCreateAssessment,
  useJob,
  useJobAssessment,
} from "@/lib/api-hooks";
import { ApiError } from "@/lib/api";

type QuestionType = "MULTIPLE_CHOICE" | "TRUE_FALSE" | "SHORT_ANSWER" | "FILE_UPLOAD";

interface QuestionDraft {
  id: string;
  type: QuestionType;
  text: string;
  points: number;
  required: boolean;
  options: string[];
  correctAnswer: string | null;
  section: string | null;
}

const newQuestion = (): QuestionDraft => ({
  id: crypto.randomUUID(),
  type: "MULTIPLE_CHOICE",
  text: "",
  points: 10,
  required: true,
  options: ["", ""],
  correctAnswer: null,
  section: null,
});

const QUESTION_TYPE_LABEL: Record<QuestionType, string> = {
  MULTIPLE_CHOICE: "Multiple Choice",
  TRUE_FALSE: "True / False",
  SHORT_ANSWER: "Short Answer",
  FILE_UPLOAD: "File Upload",
};

const AssessmentBuilder = () => {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();

  const jobQuery = useJob(jobId);
  const existingQuery = useJobAssessment(jobId);
  const createAssessment = useCreateAssessment();

  const job = jobQuery.data?.job;
  const existing = existingQuery.data?.assessment;

  const [timeLimitMin, setTimeLimitMin] = useState(30);
  const [passingScore, setPassingScore] = useState(70);
  const [randomize, setRandomize] = useState(false);
  const [questions, setQuestions] = useState<QuestionDraft[]>([newQuestion()]);
  const [showLink, setShowLink] = useState(false);

  const totalPoints = useMemo(
    () => questions.reduce((sum, q) => sum + (q.points || 0), 0),
    [questions]
  );

  const shareUrl = existing
    ? `${window.location.origin}/apply/${existing.shareSlug}`
    : "";

  const addQuestion = () => setQuestions((q) => [...q, newQuestion()]);
  const removeQuestion = (id: string) =>
    setQuestions((qs) => qs.filter((q) => q.id !== id));

  const patchQuestion = (id: string, patch: Partial<QuestionDraft>) =>
    setQuestions((qs) =>
      qs.map((q) => {
        if (q.id !== id) return q;
        const next = { ...q, ...patch };
        // When type changes, sanitize options & correctAnswer
        if (patch.type && patch.type !== q.type) {
          if (patch.type === "TRUE_FALSE") {
            next.options = ["True", "False"];
            next.correctAnswer = null;
          } else if (patch.type === "MULTIPLE_CHOICE") {
            next.options = q.options.length >= 2 ? q.options : ["", ""];
            next.correctAnswer = null;
          } else {
            next.options = [];
            next.correctAnswer = null;
          }
        }
        return next;
      })
    );

  const validate = (): string | null => {
    if (questions.length === 0) return "Add at least one question.";
    for (const [i, q] of questions.entries()) {
      const pos = i + 1;
      if (!q.text.trim()) return `Question ${pos}: text is required.`;
      if (q.points < 0) return `Question ${pos}: points must be >= 0.`;
      if (q.type === "MULTIPLE_CHOICE") {
        const cleaned = q.options.map((o) => o.trim()).filter(Boolean);
        if (cleaned.length < 2) return `Question ${pos}: provide at least two options.`;
        if (!q.correctAnswer || !cleaned.includes(q.correctAnswer.trim())) {
          return `Question ${pos}: choose a correct answer.`;
        }
      }
      if (q.type === "TRUE_FALSE") {
        if (q.correctAnswer !== "True" && q.correctAnswer !== "False") {
          return `Question ${pos}: choose True or False.`;
        }
      }
    }
    return null;
  };

  const handleGenerate = async () => {
    if (!jobId) return;
    const err = validate();
    if (err) {
      toast({ title: "Fix errors", description: err, variant: "destructive" });
      return;
    }

    try {
      await createAssessment.mutateAsync({
        jobId,
        body: {
          timeLimitMin,
          passingScore,
          randomize,
          questions: questions.map((q, i) => ({
            type: q.type,
            text: q.text.trim(),
            points: q.points,
            required: q.required,
            options:
              q.type === "MULTIPLE_CHOICE"
                ? q.options.map((o) => o.trim()).filter(Boolean)
                : q.type === "TRUE_FALSE"
                  ? ["True", "False"]
                  : [],
            correctAnswer:
              q.type === "MULTIPLE_CHOICE" || q.type === "TRUE_FALSE"
                ? q.correctAnswer
                : null,
            section: q.section,
            order: i,
          })),
        },
      });
      toast({ title: "Assessment created" });
      setShowLink(true);
    } catch (e) {
      const msg = e instanceof ApiError ? e.message : "Could not create assessment";
      toast({ title: "Create failed", description: msg, variant: "destructive" });
    }
  };

  const copyLink = (url: string) => {
    navigator.clipboard
      .writeText(url)
      .then(() => toast({ title: "Copied", description: url }))
      .catch(() =>
        toast({
          title: "Copy failed",
          description: "Could not copy to clipboard",
          variant: "destructive",
        })
      );
  };

  if (!jobId) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="stat-card text-center py-12">
          <p className="text-foreground font-semibold mb-2">No job selected</p>
          <p className="text-sm text-muted-foreground mb-4">
            Pick a job from your jobs list to attach an assessment.
          </p>
          <Button onClick={() => navigate("/business/jobs")}>Go to Jobs</Button>
        </div>
      </div>
    );
  }

  if (jobQuery.isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="stat-card text-center py-12">
          <p className="font-semibold text-foreground mb-2">Job not found</p>
          <Button variant="outline" onClick={() => navigate("/business/jobs")} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Jobs
          </Button>
        </div>
      </div>
    );
  }

  // Existing assessment view
  if (existing) {
    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <button
            onClick={() => navigate("/business/jobs")}
            className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Jobs
          </button>
          <h2 className="text-lg font-semibold text-foreground">
            Assessment for {job.title}
          </h2>
          <p className="text-sm text-muted-foreground">
            This job already has an assessment attached.
          </p>
        </div>

        <div className="stat-card space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
            <div>
              <p className="text-muted-foreground">Time Limit</p>
              <p className="font-semibold text-foreground">{existing.timeLimitMin} min</p>
            </div>
            <div>
              <p className="text-muted-foreground">Passing Score</p>
              <p className="font-semibold text-foreground">{existing.passingScore}%</p>
            </div>
            <div>
              <p className="text-muted-foreground">Questions</p>
              <p className="font-semibold text-foreground">
                {existing.questions?.length ?? 0}
              </p>
            </div>
          </div>

          <div className="p-3 rounded-lg bg-muted/40">
            <p className="text-xs text-muted-foreground mb-2">Shareable link</p>
            <div className="flex items-center gap-2">
              <code className="text-sm text-foreground flex-1 truncate">{shareUrl}</code>
              <Button size="sm" variant="ghost" onClick={() => copyLink(shareUrl)}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {existing.questions && existing.questions.length > 0 && (
          <div className="space-y-3">
            {existing.questions.map((q, i) => (
              <div key={q.id} className="stat-card">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <p className="font-medium text-foreground">
                    {i + 1}. {q.text}
                  </p>
                  <Badge variant="outline" className="text-xs shrink-0">
                    {QUESTION_TYPE_LABEL[q.type as QuestionType]}
                  </Badge>
                </div>
                {q.options.length > 0 && (
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4 list-disc">
                    {q.options.map((opt, idx) => (
                      <li
                        key={`${q.id}-${idx}`}
                        className={
                          q.correctAnswer === opt ? "text-success font-medium" : undefined
                        }
                      >
                        {opt}
                      </li>
                    ))}
                  </ul>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {q.points} pts {q.required ? "· required" : ""}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <button
          onClick={() => navigate("/business/jobs")}
          className="text-sm text-muted-foreground hover:text-foreground inline-flex items-center gap-1 mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Jobs
        </button>
        <h2 className="text-lg font-semibold text-foreground inline-flex items-center gap-2">
          <ClipboardList className="w-5 h-5" /> New Assessment for {job.title}
        </h2>
        <p className="text-sm text-muted-foreground">
          Define questions, scoring and the time limit. Candidates will see this after they apply.
        </p>
      </div>

      {/* Settings */}
      <div className="stat-card animate-fade-in">
        <h3 className="text-base font-semibold text-foreground mb-4">Settings</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Time Limit (minutes)</Label>
            <Input
              type="number"
              min={1}
              value={timeLimitMin}
              onChange={(e) => setTimeLimitMin(parseInt(e.target.value) || 0)}
            />
          </div>
          <div className="space-y-2">
            <Label>Passing Score (%)</Label>
            <Input
              type="number"
              min={0}
              max={100}
              value={passingScore}
              onChange={(e) => setPassingScore(parseInt(e.target.value) || 0)}
            />
          </div>
          <div className="space-y-2">
            <Label>&nbsp;</Label>
            <div className="flex items-center gap-2 h-10">
              <Switch checked={randomize} onCheckedChange={setRandomize} />
              <span className="text-sm text-muted-foreground flex items-center gap-1">
                <Shuffle className="w-3.5 h-3.5" /> Randomize
              </span>
            </div>
          </div>
        </div>
        <div className="mt-4 p-3 rounded-lg bg-accent/50 text-sm">
          <span className="text-muted-foreground">Total Points: </span>
          <span className="font-semibold text-foreground">{totalPoints}</span>
          <span className="text-muted-foreground ml-3">Questions: </span>
          <span className="font-semibold text-foreground">{questions.length}</span>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-3">
        {questions.map((q, i) => (
          <div
            key={q.id}
            className="stat-card animate-fade-in"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="flex items-start gap-3">
              <GripVertical className="w-4 h-4 text-muted-foreground mt-2 shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">
                    Question {i + 1}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeQuestion(q.id)}
                    className="text-muted-foreground hover:text-destructive"
                    disabled={questions.length === 1}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>

                <Textarea
                  placeholder="Enter your question..."
                  value={q.text}
                  onChange={(e) => patchQuestion(q.id, { text: e.target.value })}
                  rows={2}
                />

                <div className="flex flex-wrap gap-3 items-center">
                  <Select
                    value={q.type}
                    onValueChange={(v) => patchQuestion(q.id, { type: v as QuestionType })}
                  >
                    <SelectTrigger className="w-44">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(QUESTION_TYPE_LABEL) as QuestionType[]).map((t) => (
                        <SelectItem key={t} value={t}>
                          {QUESTION_TYPE_LABEL[t]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-1.5">
                    <Input
                      type="number"
                      className="w-20"
                      min={0}
                      value={q.points}
                      onChange={(e) =>
                        patchQuestion(q.id, { points: parseInt(e.target.value) || 0 })
                      }
                    />
                    <span className="text-xs text-muted-foreground">pts</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Switch
                      checked={q.required}
                      onCheckedChange={(v) => patchQuestion(q.id, { required: v })}
                    />
                    <span className="text-xs text-muted-foreground">Required</span>
                  </div>
                </div>

                {q.type === "MULTIPLE_CHOICE" && (
                  <MultipleChoiceEditor
                    value={q}
                    onChange={(next) => patchQuestion(q.id, next)}
                  />
                )}

                {q.type === "TRUE_FALSE" && (
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Correct answer</Label>
                    <RadioGroup
                      value={q.correctAnswer ?? ""}
                      onValueChange={(v) => patchQuestion(q.id, { correctAnswer: v })}
                      className="flex gap-4"
                    >
                      <label className="flex items-center gap-2 text-sm">
                        <RadioGroupItem value="True" id={`${q.id}-true`} />
                        True
                      </label>
                      <label className="flex items-center gap-2 text-sm">
                        <RadioGroupItem value="False" id={`${q.id}-false`} />
                        False
                      </label>
                    </RadioGroup>
                  </div>
                )}

                {(q.type === "SHORT_ANSWER" || q.type === "FILE_UPLOAD") && (
                  <p className="text-xs text-muted-foreground italic">
                    {q.type === "SHORT_ANSWER"
                      ? "Candidates will type a free-form answer. Manually graded."
                      : "Candidates will upload a file. Manually graded."}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button variant="outline" className="w-full gap-2" onClick={addQuestion}>
        <Plus className="w-4 h-4" /> Add Question
      </Button>

      <Button
        className="w-full gap-2"
        onClick={handleGenerate}
        disabled={createAssessment.isPending}
      >
        <LinkIcon className="w-4 h-4" />
        {createAssessment.isPending ? "Saving..." : "Save Assessment & Generate Link"}
      </Button>

      {/* Link Dialog */}
      <Dialog open={showLink} onOpenChange={setShowLink}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assessment created</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Share this link with candidates. They will need to log in (or sign up) to apply.
            </p>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <code className="text-sm text-foreground flex-1 truncate">{shareUrl}</code>
              <Button variant="ghost" size="sm" onClick={() => copyLink(shareUrl)}>
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setShowLink(false)}>
                Close
              </Button>
              <Button onClick={() => navigate("/business/jobs")}>Back to Jobs</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const MultipleChoiceEditor = ({
  value,
  onChange,
}: {
  value: QuestionDraft;
  onChange: (patch: Partial<QuestionDraft>) => void;
}) => {
  const updateOption = (idx: number, text: string) => {
    const next = [...value.options];
    next[idx] = text;
    const patch: Partial<QuestionDraft> = { options: next };
    if (value.correctAnswer && value.options[idx] === value.correctAnswer) {
      patch.correctAnswer = text;
    }
    onChange(patch);
  };

  const addOption = () => onChange({ options: [...value.options, ""] });

  const removeOption = (idx: number) => {
    if (value.options.length <= 2) return;
    const removed = value.options[idx];
    const next = value.options.filter((_, i) => i !== idx);
    const patch: Partial<QuestionDraft> = { options: next };
    if (value.correctAnswer === removed) patch.correctAnswer = null;
    onChange(patch);
  };

  return (
    <div className="space-y-2">
      <Label className="text-xs text-muted-foreground">
        Options (select the correct one)
      </Label>
      <RadioGroup
        value={value.correctAnswer ?? ""}
        onValueChange={(v) => onChange({ correctAnswer: v })}
        className="space-y-2"
      >
        {value.options.map((opt, idx) => (
          <div key={idx} className="flex items-center gap-2">
            <RadioGroupItem value={opt} id={`${value.id}-opt-${idx}`} disabled={!opt.trim()} />
            <Input
              placeholder={`Option ${idx + 1}`}
              value={opt}
              onChange={(e) => updateOption(idx, e.target.value)}
              className="flex-1"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeOption(idx)}
              disabled={value.options.length <= 2}
              className="text-muted-foreground hover:text-destructive"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </Button>
          </div>
        ))}
      </RadioGroup>
      <Button type="button" variant="outline" size="sm" onClick={addOption} className="gap-1.5">
        <Plus className="w-3.5 h-3.5" /> Add option
      </Button>
    </div>
  );
};

export default AssessmentBuilder;
