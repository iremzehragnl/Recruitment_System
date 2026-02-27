import { job } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import {
  Zap,
  Clock,
  FileText,
  CheckCircle2,
  ArrowRight,
  Briefcase,
} from "lucide-react";

const CandidateDashboard = () => {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b border-border px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">SmartRecruit</span>
          </Link>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-success/10 text-success flex items-center justify-center text-xs font-semibold">
              SJ
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8 animate-fade-in">
          <h1 className="text-2xl font-bold text-foreground mb-1">Welcome back, Sarah 👋</h1>
          <p className="text-muted-foreground">Here's your application status</p>
        </div>

        {/* Application Card */}
        <div className="stat-card animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-xl gradient-primary flex items-center justify-center shrink-0">
              <Briefcase className="w-6 h-6 text-primary-foreground" />
            </div>
            <div className="flex-1">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <h2 className="text-lg font-semibold text-foreground">{job.title}</h2>
                  <p className="text-sm text-muted-foreground">{job.company}</p>
                </div>
                <Badge className="bg-accent text-accent-foreground border-0 w-fit">
                  Assessment Available
                </Badge>
              </div>

              <p className="text-sm text-muted-foreground mb-4">{job.description}</p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {job.skills.map((s) => (
                  <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground mb-5">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> {job.timeLimit} min
                </span>
                <span className="flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5" /> {job.totalQuestions} questions
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> {job.passingScore}% to pass
                </span>
              </div>

              <div className="flex gap-3">
                <Link to="/candidate/assessment">
                  <Button className="gap-2">
                    Start Assessment <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/candidate/results">
                  <Button variant="outline" className="gap-2">
                    View Results
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* AI Match */}
        <div className="stat-card mt-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <h3 className="text-sm font-medium text-muted-foreground mb-3">AI Skill Analysis</h3>
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-success/10">
              <span className="text-sm font-semibold text-success">92%</span>
              <span className="text-sm text-muted-foreground">Skill Match</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-success/10">
              <span className="text-sm font-semibold text-success">88</span>
              <span className="text-sm text-muted-foreground">Resume Score</span>
            </div>
            <Badge className="bg-success/10 text-success border-0">
              🏆 Strong Fit
            </Badge>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;
