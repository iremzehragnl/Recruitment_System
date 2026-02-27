import { candidates } from "@/data/mockData";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Filter, Eye, Download, CheckCircle, XCircle, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";

const Applicants = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedCandidate, setSelectedCandidate] = useState<typeof candidates[0] | null>(null);

  const filtered = candidates.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="stat-card">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search candidates..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-muted-foreground" />
            {["all", "passed", "failed", "pending"].map((s) => (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${
                  statusFilter === s
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="stat-card overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">All Applicants ({filtered.length})</h2>
          <Button variant="outline" size="sm" className="gap-1.5">
            <Download className="w-3.5 h-3.5" /> Export
          </Button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-2 font-medium text-muted-foreground">Candidate</th>
              <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden md:table-cell">Email</th>
              <th className="text-left py-3 px-2 font-medium text-muted-foreground">Score</th>
              <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
              <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden lg:table-cell">AI Match</th>
              <th className="text-right py-3 px-2 font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((c) => (
              <tr key={c.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-semibold shrink-0">
                      {c.avatar}
                    </div>
                    <div>
                      <p className="font-medium text-foreground">{c.name}</p>
                      <p className="text-xs text-muted-foreground md:hidden">{c.email}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-2 text-muted-foreground hidden md:table-cell">{c.email}</td>
                <td className="py-3 px-2 font-semibold text-foreground">
                  {c.status === "pending" ? "—" : `${c.score}%`}
                </td>
                <td className="py-3 px-2">
                  <StatusBadge status={c.status} />
                </td>
                <td className="py-3 px-2 hidden lg:table-cell">
                  <AiMatchBadge match={c.aiMatch} />
                </td>
                <td className="py-3 px-2 text-right">
                  <Button variant="ghost" size="sm" onClick={() => setSelectedCandidate(c)}>
                    <Eye className="w-4 h-4" />
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedCandidate} onOpenChange={() => setSelectedCandidate(null)}>
        <DialogContent className="max-w-lg">
          {selectedCandidate && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">
                    {selectedCandidate.avatar}
                  </div>
                  <div>
                    <span>{selectedCandidate.name}</span>
                    <p className="text-sm font-normal text-muted-foreground">{selectedCandidate.email}</p>
                  </div>
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-5 mt-2">
                <div className="flex items-center gap-3 flex-wrap">
                  <StatusBadge status={selectedCandidate.status} />
                  <AiMatchBadge match={selectedCandidate.aiMatch} />
                  <span className="text-xs text-muted-foreground">Applied: {selectedCandidate.appliedDate}</span>
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground mb-1">Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedCandidate.skills.map((s) => (
                      <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-foreground mb-1">Experience: {selectedCandidate.experience} years</p>
                </div>

                {selectedCandidate.sectionScores.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-foreground mb-3">Section Scores</p>
                    <div className="space-y-3">
                      {selectedCandidate.sectionScores.map((s) => (
                        <div key={s.name}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="text-muted-foreground">{s.name}</span>
                            <span className="font-medium text-foreground">{s.score}/{s.total}</span>
                          </div>
                          <Progress value={(s.score / s.total) * 100} className="h-2" />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {selectedCandidate.status !== "pending" && (
                  <div className="text-center p-4 rounded-lg bg-muted/50">
                    <p className="text-3xl font-bold text-foreground">{selectedCandidate.score}%</p>
                    <p className="text-sm text-muted-foreground">Overall Score</p>
                  </div>
                )}

                <div className="flex gap-2 pt-2">
                  <Button className="flex-1 gap-1.5" size="sm">
                    <CheckCircle className="w-3.5 h-3.5" /> Approve
                  </Button>
                  <Button variant="outline" className="flex-1 gap-1.5" size="sm">
                    <Calendar className="w-3.5 h-3.5" /> Interview
                  </Button>
                  <Button variant="destructive" className="flex-1 gap-1.5" size="sm">
                    <XCircle className="w-3.5 h-3.5" /> Reject
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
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

export default Applicants;
