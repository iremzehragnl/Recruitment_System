import { candidates, job } from "@/data/mockData";
import {
  Briefcase,
  Users,
  TrendingUp,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";

const stats = [
  { label: "Jobs Posted", value: "3", icon: Briefcase, change: "+1 this week" },
  { label: "Total Applicants", value: "12", icon: Users, change: "+5 this week" },
  { label: "Average Score", value: "76%", icon: TrendingUp, change: "+3% vs last" },
  { label: "Candidates Passed", value: "8", icon: CheckCircle2, change: "67% pass rate" },
];

const BusinessDashboard = () => {
  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className="stat-card animate-fade-in"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-muted-foreground">{stat.label}</span>
              <stat.icon className="w-4 h-4 text-primary" />
            </div>
            <p className="text-2xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-1">{stat.change}</p>
          </div>
        ))}
      </div>

      {/* Active Job */}
      <div className="stat-card animate-fade-in" style={{ animationDelay: "0.2s" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Active Job Listing</h2>
          <Link to="/business/create-job" className="text-sm text-primary hover:underline flex items-center gap-1">
            Create New <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="p-4 rounded-lg bg-accent/50 border border-border/50">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-semibold text-foreground">{job.title}</h3>
              <p className="text-sm text-muted-foreground">{job.company} · Deadline: {job.deadline}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-accent text-accent-foreground">
                {job.totalQuestions} Questions
              </Badge>
              <Badge variant="secondary" className="bg-accent text-accent-foreground">
                {job.passingScore}% to Pass
              </Badge>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Applicants */}
      <div className="stat-card animate-fade-in" style={{ animationDelay: "0.3s" }}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Recent Applicants</h2>
          <Link to="/business/applicants" className="text-sm text-primary hover:underline flex items-center gap-1">
            View All <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">Name</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden sm:table-cell">Email</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">Score</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden md:table-cell">AI Match</th>
              </tr>
            </thead>
            <tbody>
              {candidates.map((c) => (
                <tr key={c.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold">
                        {c.avatar}
                      </div>
                      <span className="font-medium text-foreground">{c.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-2 text-muted-foreground hidden sm:table-cell">{c.email}</td>
                  <td className="py-3 px-2">
                    <span className="font-semibold text-foreground">
                      {c.status === "pending" ? "—" : `${c.score}%`}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="py-3 px-2 hidden md:table-cell">
                    <AiMatchBadge match={c.aiMatch} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    passed: "bg-success/10 text-success",
    failed: "bg-destructive/10 text-destructive",
    pending: "bg-warning/10 text-warning",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[status]}`}>
      {status}
    </span>
  );
};

const AiMatchBadge = ({ match }: { match: string }) => {
  const styles: Record<string, string> = {
    "Strong Fit": "bg-success/10 text-success",
    "Moderate Fit": "bg-warning/10 text-warning",
    "Low Fit": "bg-destructive/10 text-destructive",
  };
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[match]}`}>
      {match}
    </span>
  );
};

export default BusinessDashboard;
