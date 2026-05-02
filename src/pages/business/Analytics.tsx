import { useAnalytics, useJobs } from "@/lib/api-hooks";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import { Trophy, Medal, Inbox } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const Analytics = () => {
  const jobsQuery = useJobs();
  const firstJobId = jobsQuery.data?.jobs?.[0]?.id;
  const analyticsQuery = useAnalytics(firstJobId);

  const isLoading = jobsQuery.isLoading || analyticsQuery.isLoading;

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-72 w-full" />
        ))}
      </div>
    );
  }

  if (!firstJobId || !analyticsQuery.data) {
    return (
      <div className="stat-card text-center py-16">
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
          <Inbox className="w-6 h-6 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold text-foreground mb-1">No analytics yet</h2>
        <p className="text-sm text-muted-foreground">
          Once candidates complete assessments, insights will appear here.
        </p>
      </div>
    );
  }

  const analyticsData = analyticsQuery.data;
  const totalGraded =
    analyticsData.scoreDistribution.reduce((s, b) => s + b.count, 0);
  const passFailData = [
    { name: "Passed", value: analyticsData.passFail.passed },
    { name: "Failed", value: analyticsData.passFail.failed },
  ];
  const topCandidates = analyticsData.topCandidates ?? [];

  if (totalGraded === 0 && topCandidates.length === 0) {
    return (
      <div className="stat-card text-center py-16">
        <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
          <Inbox className="w-6 h-6 text-muted-foreground" />
        </div>
        <h2 className="text-lg font-semibold text-foreground mb-1">No submissions yet</h2>
        <p className="text-sm text-muted-foreground">
          Analytics will light up once candidates submit their assessments.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Score Distribution */}
        <div className="stat-card animate-fade-in">
          <h3 className="text-base font-semibold text-foreground mb-4">Score Distribution</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={analyticsData.scoreDistribution}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="range" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Pass/Fail */}
        <div className="stat-card animate-fade-in" style={{ animationDelay: "0.1s" }}>
          <h3 className="text-base font-semibold text-foreground mb-4">Pass / Fail Ratio</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={passFailData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
              >
                <Cell fill="hsl(var(--success))" />
                <Cell fill="hsl(var(--destructive))" />
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Avg per question */}
        <div className="stat-card animate-fade-in" style={{ animationDelay: "0.2s" }}>
          <h3 className="text-base font-semibold text-foreground mb-4">Average Score per Question</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={analyticsData.questionAverages}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="question" tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(var(--muted-foreground))" }} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  fontSize: "12px",
                }}
              />
              <Line type="monotone" dataKey="average" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ fill: "hsl(var(--primary))" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top candidates */}
        <div className="stat-card animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <h3 className="text-base font-semibold text-foreground mb-4">Top 5 Candidates</h3>
          {topCandidates.length === 0 ? (
            <p className="text-sm text-muted-foreground">No graded candidates yet.</p>
          ) : (
            <div className="space-y-3">
              {topCandidates.map((c, i) => (
                <div key={c.id} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                  <div className="w-8 h-8 flex items-center justify-center shrink-0">
                    {i === 0 ? (
                      <Trophy className="w-5 h-5 text-warning" />
                    ) : i <= 2 ? (
                      <Medal className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <span className="text-sm font-bold text-muted-foreground">#{i + 1}</span>
                    )}
                  </div>
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                    {c.avatar}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-foreground text-sm">{c.name}</p>
                    <p className="text-xs text-muted-foreground">{c.skills.slice(0, 3).join(", ")}</p>
                  </div>
                  <span className="text-lg font-bold text-foreground">{c.score}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
