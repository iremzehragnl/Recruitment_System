import { useState, useRef, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Upload, FileText, Trash2, Eye, Zap, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import {
  useUpdateProfile,
  useMyCvInfo,
  useUploadCv,
  useDeleteCv,
} from "@/lib/api-hooks";
import { apiFetchBlob, ApiError } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const formatBytes = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const Profile = () => {
  const { user, logout } = useAuth();
  const updateProfile = useUpdateProfile();
  const uploadCv = useUploadCv();
  const deleteCv = useDeleteCv();
  const isCandidate = user?.role === "CANDIDATE";
  const cvInfo = useMyCvInfo(isCandidate);

  const [name, setName] = useState(user?.name ?? "");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragActive, setDragActive] = useState(false);

  const onSaveName = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await updateProfile.mutateAsync({ name: name.trim() });
      toast({ title: "Profile updated", description: "Your name has been saved." });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to update profile";
      toast({ title: "Update failed", description: msg, variant: "destructive" });
    }
  };

  const onPickFile = (file: File | undefined | null) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      toast({
        title: "Invalid file",
        description: "Please upload a PDF file.",
        variant: "destructive",
      });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "CV must be 10 MB or smaller.",
        variant: "destructive",
      });
      return;
    }
    uploadCv
      .mutateAsync(file)
      .then(() => toast({ title: "CV uploaded", description: file.name }))
      .catch((err) => {
        const msg = err instanceof ApiError ? err.message : "Upload failed";
        toast({ title: "Upload failed", description: msg, variant: "destructive" });
      });
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    onPickFile(e.dataTransfer.files?.[0]);
  };

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    onPickFile(e.target.files?.[0]);
    e.target.value = "";
  };

  const onPreview = async () => {
    try {
      const blob = await apiFetchBlob("/profile/cv");
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Could not open CV";
      toast({ title: "Preview failed", description: msg, variant: "destructive" });
    }
  };

  const onDelete = async () => {
    if (!confirm("Remove your CV?")) return;
    try {
      await deleteCv.mutateAsync();
      toast({ title: "CV removed" });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Delete failed";
      toast({ title: "Delete failed", description: msg, variant: "destructive" });
    }
  };

  const backPath = user?.role === "BUSINESS" ? "/business" : "/candidate";
  const cv = cvInfo.data?.cv ?? null;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-card border-b border-border px-4 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <Link to={backPath} className="inline-flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
              <Zap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground">SmartRecruit</span>
          </Link>
          <Button variant="ghost" size="sm" onClick={logout}>
            Sign out
          </Button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        <div>
          <h1 className="text-2xl font-bold text-foreground">Profile</h1>
          <p className="text-sm text-muted-foreground">
            Manage your account details{isCandidate ? " and CV" : ""}.
          </p>
        </div>

        <form onSubmit={onSaveName} className="stat-card space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Account</h2>
            <p className="text-xs text-muted-foreground">
              Signed in as <span className="font-medium text-foreground">{user?.email}</span>
              {user?.role && (
                <Badge variant="secondary" className="ml-2 text-xs">
                  {user.role}
                </Badge>
              )}
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">Display name</Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={1}
              maxLength={100}
            />
          </div>
          <div>
            <Button type="submit" disabled={updateProfile.isPending || name.trim() === user?.name}>
              {updateProfile.isPending ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>

        {isCandidate && (
          <div className="stat-card space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">CV / Resume</h2>
              <p className="text-xs text-muted-foreground">
                PDF only, up to 10 MB. Visible to companies you apply to.
              </p>
            </div>

            {cvInfo.isLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading...
              </div>
            ) : cv ? (
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/40 border border-border">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <FileText className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{cv.filename}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatBytes(cv.size)} · Updated {new Date(cv.updatedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <Button variant="ghost" size="sm" onClick={onPreview} className="gap-1.5">
                    <Eye className="w-4 h-4" /> Preview
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDelete}
                    disabled={deleteCv.isPending}
                    className="gap-1.5 text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" /> Delete
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No CV uploaded yet.</p>
            )}

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={onDrop}
              className={`border-2 border-dashed rounded-xl p-6 text-center transition-colors ${
                dragActive
                  ? "border-primary bg-accent"
                  : "border-border hover:border-primary/40"
              }`}
            >
              <Upload className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
              <p className="text-sm text-foreground mb-1">
                Drag and drop your PDF here
              </p>
              <p className="text-xs text-muted-foreground mb-3">or</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadCv.isPending}
                className="gap-1.5"
              >
                {uploadCv.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" /> Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" /> {cv ? "Replace CV" : "Choose file"}
                  </>
                )}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={onChange}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
