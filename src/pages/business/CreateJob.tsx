import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

const CreateJob = () => {
  const [addAssessment, setAddAssessment] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addAssessment) {
      navigate("/business/assessments");
    } else {
      toast.success("Job posted successfully!");
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="stat-card animate-fade-in">
        <h2 className="text-lg font-semibold text-foreground mb-6">Create New Job Posting</h2>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="title">Job Title</Label>
            <Input id="title" placeholder="e.g. Frontend Developer" defaultValue="" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Job Description</Label>
            <Textarea id="description" placeholder="Describe the role..." rows={4} />
          </div>

          <div className="space-y-2">
            <Label>Required Skills</Label>
            <Input placeholder="e.g. React, TypeScript (comma separated)" />
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {["React", "TypeScript", "CSS"].map((s) => (
                <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="deadline">Application Deadline</Label>
            <Input id="deadline" type="date" />
          </div>

          <div className="flex items-center justify-between p-4 rounded-lg bg-accent/50 border border-border/50">
            <div>
              <p className="font-medium text-foreground text-sm">Add Assessment</p>
              <p className="text-xs text-muted-foreground">Attach a test for candidates to complete</p>
            </div>
            <Switch checked={addAssessment} onCheckedChange={setAddAssessment} />
          </div>

          <Button type="submit" className="w-full gap-2">
            {addAssessment ? "Continue to Assessment Builder" : "Post Job"}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default CreateJob;
