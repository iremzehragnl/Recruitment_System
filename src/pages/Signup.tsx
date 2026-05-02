import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Zap, Briefcase, UserCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useRegister } from "@/lib/api-hooks";
import { useAuth } from "@/lib/auth-context";
import { ApiError } from "@/lib/api";

type Role = "BUSINESS" | "CANDIDATE";

const Signup = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const register = useRegister();
  const [role, setRole] = useState<Role>("CANDIDATE");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [error, setError] = useState<string | null>(null);

  const fromState = (location.state as { from?: string } | null)?.from;
  const defaultPath = (r: "BUSINESS" | "CANDIDATE" | "ADMIN") =>
    r === "BUSINESS" ? "/business" : "/candidate";

  if (isAuthenticated && user) {
    return <Navigate to={fromState ?? defaultPath(user.role)} replace />;
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }
    try {
      const result = await register.mutateAsync({
        email,
        password,
        name,
        role,
        companyName: role === "BUSINESS" ? (companyName || `${name}'s Company`) : undefined,
      });
      navigate(fromState ?? defaultPath(result.user.role), { replace: true });
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
      else setError("Unable to create account. Please try again.");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8 animate-fade-in">
          <Link to="/" className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">SmartRecruit</span>
          </Link>
          <h1 className="text-2xl font-bold text-foreground mb-1">Create your account</h1>
          <p className="text-muted-foreground text-sm">Choose the role that fits you</p>
        </div>

        <form onSubmit={onSubmit} className="stat-card space-y-4 animate-fade-in">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setRole("CANDIDATE")}
              className={`p-3 rounded-lg border-2 text-left transition-all ${
                role === "CANDIDATE"
                  ? "border-primary bg-accent"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <UserCircle className="w-5 h-5 mb-1 text-primary" />
              <p className="text-sm font-semibold text-foreground">Candidate</p>
              <p className="text-xs text-muted-foreground">Apply and take assessments</p>
            </button>
            <button
              type="button"
              onClick={() => setRole("BUSINESS")}
              className={`p-3 rounded-lg border-2 text-left transition-all ${
                role === "BUSINESS"
                  ? "border-primary bg-accent"
                  : "border-border hover:border-primary/30"
              }`}
            >
              <Briefcase className="w-5 h-5 mb-1 text-primary" />
              <p className="text-sm font-semibold text-foreground">Business</p>
              <p className="text-xs text-muted-foreground">Post jobs and review</p>
            </button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>

          {role === "BUSINESS" && (
            <div className="space-y-2">
              <Label htmlFor="companyName">Company name</Label>
              <Input
                id="companyName"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                placeholder="Acme Inc."
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={8}
              required
            />
            <p className="text-xs text-muted-foreground">At least 8 characters</p>
          </div>

          {error && (
            <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>
          )}

          <Button type="submit" className="w-full" disabled={register.isPending}>
            {register.isPending ? "Creating account..." : "Create account"}
          </Button>

          <p className="text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              state={fromState ? { from: fromState } : undefined}
              className="text-primary font-medium hover:underline"
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Signup;
