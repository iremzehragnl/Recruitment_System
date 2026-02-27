import { job } from "@/data/mockData";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Award, BarChart3, ArrowLeft, Eye, EyeOff } from "lucide-react";
import { Link } from "react-router-dom";
import { useState } from "react";

const resultData = {
  score: 82,
  status: "passed" as const,
  sections: [
    { name: "HTML/CSS", score: 18, total: 20 },
    { name: "JavaScript", score: 22, total: 30 },
    { name: "React", score: 28, total: 30 },
    { name: "Problem Solving", score: 14, total: 20 },
  ],
  rank: 2,
  totalCandidates: 12,
  feedback: "Great performance! You demonstrated strong knowledge in React and HTML/CSS. Consider improving your problem-solving approach for complex scenarios.",
};

const Results = () => {
  const [showAnswers, setShowAnswers] = useState(false);
  const passed = resultData.score >= job.passingScore;
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (resultData.score / 100) * circumference;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Link to="/candidate" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-8">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>

        {/* Score circle */}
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
              <span className="text-3xl font-bold text-foreground">{resultData.score}%</span>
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

          <p className="text-sm text-muted-foreground">
            Passing Score: {job.passingScore}% · {job.title}
          </p>
        </div>

        {/* Ranking */}
        <div className="stat-card flex items-center gap-4 mt-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <div className="w-12 h-12 rounded-xl bg-warning/10 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6 text-warning" />
          </div>
          <div>
            <p className="font-semibold text-foreground">
              Ranked #{resultData.rank} of {resultData.totalCandidates}
            </p>
            <p className="text-sm text-muted-foreground">Top Candidate Badge</p>
          </div>
        </div>

        {/* Section Breakdown */}
        <div className="stat-card mt-4 animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-4 h-4 text-primary" />
            <h3 className="font-semibold text-foreground">Section Breakdown</h3>
          </div>
          <div className="space-y-4">
            {resultData.sections.map((s) => (
              <div key={s.name}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-muted-foreground">{s.name}</span>
                  <span className="font-medium text-foreground">
                    {s.score}/{s.total} ({Math.round((s.score / s.total) * 100)}%)
                  </span>
                </div>
                <Progress value={(s.score / s.total) * 100} className="h-2.5" />
              </div>
            ))}
          </div>
        </div>

        {/* Feedback */}
        <div className="stat-card mt-4 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <h3 className="font-semibold text-foreground mb-2">Feedback</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{resultData.feedback}</p>
        </div>

        {/* Toggle answers */}
        <div className="mt-4 animate-fade-in" style={{ animationDelay: "0.4s" }}>
          <Button variant="outline" className="w-full gap-2" onClick={() => setShowAnswers(!showAnswers)}>
            {showAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showAnswers ? "Hide Correct Answers" : "Show Correct Answers"}
          </Button>

          {showAnswers && (
            <div className="mt-4 space-y-2">
              {[
                { q: "useState hook for state management", a: "useState" },
                { q: "TypeScript is a superset of JS", a: "True" },
                { q: "CSS stands for", a: "Cascading Style Sheets" },
              ].map((item, i) => (
                <div key={i} className="p-3 rounded-lg bg-muted/50 text-sm">
                  <span className="text-muted-foreground">Q{i + 1}: </span>
                  <span className="font-medium text-success">{item.a}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Results;
