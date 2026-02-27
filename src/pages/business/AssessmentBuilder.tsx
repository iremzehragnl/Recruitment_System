import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  GripVertical,
  Copy,
  Link as LinkIcon,
  Shuffle,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface QuestionItem {
  id: string;
  type: string;
  text: string;
  points: number;
  required: boolean;
}

const AssessmentBuilder = () => {
  const [questions, setQuestions] = useState<QuestionItem[]>([
    { id: "1", type: "multiple-choice", text: "Sample question", points: 10, required: true },
  ]);
  const [timeLimit, setTimeLimit] = useState("30");
  const [passingScore, setPassingScore] = useState("70");
  const [randomize, setRandomize] = useState(false);
  const [showLink, setShowLink] = useState(false);

  const totalScore = questions.reduce((sum, q) => sum + q.points, 0);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { id: Date.now().toString(), type: "multiple-choice", text: "", points: 10, required: true },
    ]);
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter((q) => q.id !== id));
  };

  const updateQuestion = (id: string, field: string, value: string | number | boolean) => {
    setQuestions(questions.map((q) => (q.id === id ? { ...q, [field]: value } : q)));
  };

  const handleGenerate = () => {
    setShowLink(true);
    toast.success("Assessment created successfully!");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Settings */}
      <div className="stat-card animate-fade-in">
        <h2 className="text-lg font-semibold text-foreground mb-4">Assessment Settings</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label>Time Limit (minutes)</Label>
            <Input type="number" value={timeLimit} onChange={(e) => setTimeLimit(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label>Passing Score (%)</Label>
            <Input type="number" value={passingScore} onChange={(e) => setPassingScore(e.target.value)} />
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
          <span className="text-muted-foreground">Total Score: </span>
          <span className="font-semibold text-foreground">{totalScore} pts</span>
          <span className="text-muted-foreground ml-3">Questions: </span>
          <span className="font-semibold text-foreground">{questions.length}</span>
        </div>
      </div>

      {/* Questions */}
      <div className="space-y-3">
        {questions.map((q, i) => (
          <div key={q.id} className="stat-card animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
            <div className="flex items-start gap-3">
              <GripVertical className="w-4 h-4 text-muted-foreground mt-2 cursor-grab shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-muted-foreground">Question {i + 1}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeQuestion(q.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <Textarea
                  placeholder="Enter your question..."
                  value={q.text}
                  onChange={(e) => updateQuestion(q.id, "text", e.target.value)}
                  rows={2}
                />
                <div className="flex flex-wrap gap-3 items-center">
                  <Select value={q.type} onValueChange={(v) => updateQuestion(q.id, "type", v)}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="multiple-choice">Multiple Choice</SelectItem>
                      <SelectItem value="true-false">True/False</SelectItem>
                      <SelectItem value="short-answer">Short Answer</SelectItem>
                      <SelectItem value="file-upload">File Upload</SelectItem>
                    </SelectContent>
                  </Select>
                  <div className="flex items-center gap-1.5">
                    <Input
                      type="number"
                      className="w-20"
                      value={q.points}
                      onChange={(e) => updateQuestion(q.id, "points", parseInt(e.target.value) || 0)}
                    />
                    <span className="text-xs text-muted-foreground">pts</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Switch
                      checked={q.required}
                      onCheckedChange={(v) => updateQuestion(q.id, "required", v)}
                    />
                    <span className="text-xs text-muted-foreground">Required</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Button variant="outline" className="w-full gap-2" onClick={addQuestion}>
        <Plus className="w-4 h-4" /> Add Question
      </Button>

      <Button className="w-full gap-2" onClick={handleGenerate}>
        <LinkIcon className="w-4 h-4" /> Generate Shareable Link
      </Button>

      {/* Link Dialog */}
      <Dialog open={showLink} onOpenChange={setShowLink}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assessment Link Generated</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">Share this link with candidates:</p>
            <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
              <code className="text-sm text-foreground flex-1 truncate">
                smartrecruit.app/apply/frontend-dev-123
              </code>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText("smartrecruit.app/apply/frontend-dev-123");
                  toast.success("Copied to clipboard!");
                }}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AssessmentBuilder;
