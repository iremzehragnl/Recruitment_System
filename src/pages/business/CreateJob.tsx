import { useState, type KeyboardEvent } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { ArrowRight, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCreateJob } from "@/lib/api-hooks";
import { ApiError } from "@/lib/api";

const CreateJob = () => {
  const navigate = useNavigate();
  const createJob = useCreateJob();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [deadline, setDeadline] = useState("");
  const [addAssessment, setAddAssessment] = useState(false);
  const [openImmediately, setOpenImmediately] = useState(true);

  const addSkillsFromInput = () => {
    const parts = skillInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setSkills((prev) => Array.from(new Set([...prev, ...parts])));
    setSkillInput("");
  };

  const removeSkill = (s: string) => {
    setSkills((prev) => prev.filter((x) => x !== s));
  };

  const handleSkillKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkillsFromInput();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast({
        title: "Missing fields",
        description: "Title and description are required.",
        variant: "destructive",
      });
      return;
    }

    const todayStr = new Date().toLocaleDateString("en-CA");
    if (deadline && deadline < todayStr) {
      toast({
        title: "Invalid deadline",
        description: "Application deadline cannot be in the past.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { job } = await createJob.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        skills,
        deadline: deadline ? new Date(deadline).toISOString() : null,
        status: openImmediately ? "OPEN" : "DRAFT",
      });
      toast({
        title: "Job created",
        description: openImmediately
          ? "Your job is live and accepting applications."
          : "Saved as a draft.",
      });
      if (addAssessment) {
        navigate(`/business/jobs/${job.id}/assessment`);
      } else {
        navigate("/business/jobs");
      }
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not create job";
      toast({ title: "Create failed", description: msg, variant: "destructive" });
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="stat-card animate-fade-in">
        <h2 className="text-lg font-semibold text-foreground mb-6">Create New Job Posting</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title">Job Title</Label>
            <Input
              id="title"
              placeholder="e.g. Frontend Developer"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Job Description</Label>
            <Textarea
              id="description"
              placeholder="Describe the role..."
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="skills">Required Skills</Label>
            <div className="flex gap-2">
              <Input
                id="skills"
                placeholder="e.g. React, TypeScript (comma or Enter)"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={handleSkillKeyDown}
                onBlur={addSkillsFromInput}
              />
              <Button type="button" variant="outline" onClick={addSkillsFromInput}>
                Add
              </Button>
            </div>
            {skills.length > 0 && (
              <div className="flex gap-1.5 mt-2 flex-wrap">
                {skills.map((s) => (
                  <Badge key={s} variant="secondary" className="text-xs gap-1">
                    {s}
                    <button
                      type="button"
                      onClick={() => removeSkill(s)}
                      className="hover:text-destructive"
                      aria-label={`Remove ${s}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="deadline">Application Deadline (optional)</Label>
            <Input
              id="deadline"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              min={new Date().toLocaleDateString("en-CA")}
            />
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-accent/50 border border-border/50">
            <div>
              <p className="font-medium text-foreground text-sm">Publish immediately</p>
              <p className="text-xs text-muted-foreground">
                Off saves as draft. On makes it visible to candidates.
              </p>
            </div>
            <Switch checked={openImmediately} onCheckedChange={setOpenImmediately} />
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-accent/50 border border-border/50">
            <div>
              <p className="font-medium text-foreground text-sm">Add Assessment</p>
              <p className="text-xs text-muted-foreground">
                Attach a test for candidates to complete after applying.
              </p>
            </div>
            <Switch checked={addAssessment} onCheckedChange={setAddAssessment} />
          </div>

          <Button type="submit" className="w-full gap-2" disabled={createJob.isPending}>
            {createJob.isPending
              ? "Creating..."
              : addAssessment
                ? "Continue to Assessment Builder"
                : "Post Job"}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default CreateJob;
