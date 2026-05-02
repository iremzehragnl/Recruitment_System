import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDeleteJob, useJobs, useUpdateJob } from "@/lib/api-hooks";
import { ApiError } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Briefcase,
  Calendar,
  ClipboardList,
  Copy,
  Link as LinkIcon,
  MoreHorizontal,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { JobDTO } from "@/lib/api-types";

type JobStatus = "DRAFT" | "OPEN" | "CLOSED";

const statusBadgeClass: Record<JobStatus, string> = {
  OPEN: "bg-success/10 text-success",
  DRAFT: "bg-warning/10 text-warning",
  CLOSED: "bg-muted text-muted-foreground",
};

const formatDate = (iso: string | null) => {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleDateString();
  } catch {
    return iso;
  }
};

const Jobs = () => {
  const navigate = useNavigate();
  const jobsQuery = useJobs();
  const updateJob = useUpdateJob();
  const deleteJob = useDeleteJob();

  const jobs = jobsQuery.data?.jobs ?? [];

  const [editing, setEditing] = useState<JobDTO | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const sortedJobs = useMemo(
    () =>
      [...jobs].sort((a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [jobs]
  );

  const handleStatusChange = async (job: JobDTO, status: JobStatus) => {
    if (job.status === status) return;
    try {
      await updateJob.mutateAsync({ id: job.id, body: { status } });
      toast({ title: "Job updated", description: `Status set to ${status}.` });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not update job";
      toast({ title: "Update failed", description: msg, variant: "destructive" });
    }
  };

  const handleDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      await deleteJob.mutateAsync(confirmDeleteId);
      toast({ title: "Job deleted" });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not delete job";
      toast({ title: "Delete failed", description: msg, variant: "destructive" });
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const copyShareLink = (slug: string) => {
    const url = `${window.location.origin}/apply/${slug}`;
    navigator.clipboard
      .writeText(url)
      .then(() => toast({ title: "Link copied", description: url }))
      .catch(() =>
        toast({
          title: "Copy failed",
          description: "Could not copy to clipboard",
          variant: "destructive",
        })
      );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-foreground">My Jobs</h2>
          <p className="text-sm text-muted-foreground">
            Manage postings, attach assessments, and review applicants.
          </p>
        </div>
        <Link to="/business/create-job">
          <Button className="gap-2">
            <Plus className="w-4 h-4" /> New Job
          </Button>
        </Link>
      </div>

      <div className="stat-card">
        {jobsQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : sortedJobs.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-12 h-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="font-semibold text-foreground mb-1">No jobs yet</p>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first job posting to start receiving applications.
            </p>
            <Link to="/business/create-job">
              <Button className="gap-2">
                <Plus className="w-4 h-4" /> Create Job
              </Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Title</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden md:table-cell">
                    Applicants
                  </th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden md:table-cell">
                    Assessment
                  </th>
                  <th className="text-left py-3 px-2 font-medium text-muted-foreground hidden lg:table-cell">
                    Deadline
                  </th>
                  <th className="text-right py-3 px-2 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {sortedJobs.map((job) => (
                  <tr key={job.id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                    <td className="py-3 px-2">
                      <p className="font-medium text-foreground">{job.title}</p>
                      {job.skills.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1">
                          {job.skills.slice(0, 3).map((s) => (
                            <Badge key={s} variant="secondary" className="text-xs">
                              {s}
                            </Badge>
                          ))}
                          {job.skills.length > 3 && (
                            <span className="text-xs text-muted-foreground">
                              +{job.skills.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <Select
                        value={job.status}
                        onValueChange={(v) => handleStatusChange(job, v as JobStatus)}
                      >
                        <SelectTrigger
                          className={`h-8 w-28 text-xs font-medium border-0 ${statusBadgeClass[job.status]}`}
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DRAFT">Draft</SelectItem>
                          <SelectItem value="OPEN">Open</SelectItem>
                          <SelectItem value="CLOSED">Closed</SelectItem>
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="py-3 px-2 text-foreground hidden md:table-cell">
                      <Link
                        to={`/business/applicants?jobId=${job.id}`}
                        className="inline-flex items-center gap-1.5 hover:text-primary"
                      >
                        <Users className="w-3.5 h-3.5" />
                        {job._count?.applications ?? 0}
                      </Link>
                    </td>
                    <td className="py-3 px-2 hidden md:table-cell">
                      {job.assessment ? (
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs gap-1">
                            <ClipboardList className="w-3 h-3" /> Attached
                          </Badge>
                          <button
                            onClick={() => copyShareLink(job.assessment!.shareSlug)}
                            className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                            title="Copy share link"
                          >
                            <Copy className="w-3 h-3" /> Link
                          </button>
                        </div>
                      ) : (
                        <Link
                          to={`/business/jobs/${job.id}/assessment`}
                          className="text-xs text-primary hover:underline inline-flex items-center gap-1"
                        >
                          <Plus className="w-3 h-3" /> Add assessment
                        </Link>
                      )}
                    </td>
                    <td className="py-3 px-2 text-muted-foreground hidden lg:table-cell">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {formatDate(job.deadline)}
                      </span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => setEditing(job)}>
                            <Pencil className="w-3.5 h-3.5 mr-2" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate(`/business/jobs/${job.id}/assessment`)}
                          >
                            <ClipboardList className="w-3.5 h-3.5 mr-2" />
                            {job.assessment ? "View assessment" : "Add assessment"}
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate(`/business/applicants?jobId=${job.id}`)}
                          >
                            <Users className="w-3.5 h-3.5 mr-2" /> View applicants
                          </DropdownMenuItem>
                          {job.assessment && (
                            <DropdownMenuItem onClick={() => copyShareLink(job.assessment!.shareSlug)}>
                              <LinkIcon className="w-3.5 h-3.5 mr-2" /> Copy share link
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => setConfirmDeleteId(job.id)}
                            className="text-destructive focus:text-destructive"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-2" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <EditJobDialog
        job={editing}
        onClose={() => setEditing(null)}
        onSaved={() => setEditing(null)}
      />

      <AlertDialog
        open={!!confirmDeleteId}
        onOpenChange={(open) => !open && setConfirmDeleteId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this job?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the job, its assessment and all applications. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

const toDateInput = (iso: string | null): string => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  } catch {
    return "";
  }
};

const EditJobDialog = ({
  job,
  onClose,
  onSaved,
}: {
  job: JobDTO | null;
  onClose: () => void;
  onSaved: () => void;
}) => {
  const updateJob = useUpdateJob();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState("");
  const [deadline, setDeadline] = useState("");
  const [status, setStatus] = useState<JobStatus>("OPEN");

  useEffect(() => {
    if (!job) return;
    setTitle(job.title);
    setDescription(job.description);
    setSkills(job.skills);
    setSkillInput("");
    setDeadline(toDateInput(job.deadline));
    setStatus(job.status);
  }, [job?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const addSkillsFromInput = () => {
    const parts = skillInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;
    setSkills((prev) => Array.from(new Set([...prev, ...parts])));
    setSkillInput("");
  };

  const handleSkillKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkillsFromInput();
    }
  };

  const handleSave = async () => {
    if (!job) return;
    if (!title.trim() || !description.trim()) {
      toast({
        title: "Missing fields",
        description: "Title and description are required.",
        variant: "destructive",
      });
      return;
    }
    try {
      await updateJob.mutateAsync({
        id: job.id,
        body: {
          title: title.trim(),
          description: description.trim(),
          skills,
          deadline: deadline ? new Date(deadline).toISOString() : null,
          status,
        },
      });
      toast({ title: "Job updated" });
      onSaved();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not update job";
      toast({ title: "Update failed", description: msg, variant: "destructive" });
    }
  };

  return (
    <Dialog open={!!job} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Job</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Title</Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              id="edit-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-skills">Skills</Label>
            <div className="flex gap-2">
              <Input
                id="edit-skills"
                placeholder="Add a skill, then Enter"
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
              <div className="flex flex-wrap gap-1.5 mt-2">
                {skills.map((s) => (
                  <Badge key={s} variant="secondary" className="text-xs gap-1">
                    {s}
                    <button
                      type="button"
                      onClick={() => setSkills((prev) => prev.filter((x) => x !== s))}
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

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="edit-deadline">Deadline</Label>
              <Input
                id="edit-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as JobStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="OPEN">Open</SelectItem>
                  <SelectItem value="CLOSED">Closed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={updateJob.isPending}>
            {updateJob.isPending ? "Saving..." : "Save changes"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default Jobs;
