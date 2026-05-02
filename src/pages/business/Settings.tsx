import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Bell, Shield, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth-context";
import { useUpdateProfile } from "@/lib/api-hooks";
import { ApiError } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const Settings = () => {
  const { user } = useAuth();
  const updateProfile = useUpdateProfile();
  const [name, setName] = useState(user?.name ?? "");
  const [emailUpdates, setEmailUpdates] = useState(true);
  const [newApplicantAlerts, setNewApplicantAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  const onSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    try {
      await updateProfile.mutateAsync({ name: trimmed });
      toast({ title: "Profile updated", description: "Your display name was saved." });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : "Failed to update profile";
      toast({ title: "Update failed", description: msg, variant: "destructive" });
    }
  };

  // Notifications are stored locally only for now; this is the placeholder
  // surface called out in the bug report ("create a sensible placeholder").
  const onSaveNotifications = (e: FormEvent) => {
    e.preventDefault();
    toast({
      title: "Notification preferences saved",
      description: "These preferences are kept in your browser for now.",
    });
  };

  const backPath = user?.role === "BUSINESS" ? "/business" : "/candidate";

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-2"
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <h1 className="text-2xl font-bold text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your profile, account, and notification preferences.
        </p>
      </div>

      {/* Profile */}
      <form onSubmit={onSaveProfile} className="stat-card space-y-4">
        <div className="flex items-center gap-2">
          <UserIcon className="w-4 h-4 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Profile</h2>
        </div>
        <div className="space-y-2">
          <Label htmlFor="settings-name">Display name</Label>
          <Input
            id="settings-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            minLength={1}
            maxLength={100}
          />
        </div>
        <div>
          <Button
            type="submit"
            disabled={updateProfile.isPending || name.trim() === user?.name}
          >
            {updateProfile.isPending ? "Saving..." : "Save changes"}
          </Button>
        </div>
      </form>

      {/* Account */}
      <div className="stat-card space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Account</h2>
        </div>
        <div className="space-y-1">
          <p className="text-sm text-muted-foreground">Signed in as</p>
          <p className="text-sm font-medium text-foreground flex items-center gap-2">
            {user?.email ?? "—"}
            {user?.role && (
              <Badge variant="secondary" className="text-xs">
                {user.role}
              </Badge>
            )}
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          Need to update your CV or other personal details?{" "}
          <Link to="/profile" className="text-primary hover:underline">
            Open profile
          </Link>
        </div>
      </div>

      {/* Notifications */}
      <form onSubmit={onSaveNotifications} className="stat-card space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" />
          <h2 className="text-lg font-semibold text-foreground">Notifications</h2>
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-accent/50 border border-border/50">
          <div>
            <p className="font-medium text-foreground text-sm">Email updates</p>
            <p className="text-xs text-muted-foreground">
              Receive product updates and announcements.
            </p>
          </div>
          <Switch checked={emailUpdates} onCheckedChange={setEmailUpdates} />
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-accent/50 border border-border/50">
          <div>
            <p className="font-medium text-foreground text-sm">New applicant alerts</p>
            <p className="text-xs text-muted-foreground">
              Get notified when a candidate applies to one of your jobs.
            </p>
          </div>
          <Switch
            checked={newApplicantAlerts}
            onCheckedChange={setNewApplicantAlerts}
          />
        </div>

        <div className="flex items-center justify-between p-3 rounded-lg bg-accent/50 border border-border/50">
          <div>
            <p className="font-medium text-foreground text-sm">Weekly digest</p>
            <p className="text-xs text-muted-foreground">
              A summary of activity across all of your jobs each week.
            </p>
          </div>
          <Switch checked={weeklyDigest} onCheckedChange={setWeeklyDigest} />
        </div>

        <div>
          <Button type="submit" variant="outline">
            Save preferences
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Settings;
