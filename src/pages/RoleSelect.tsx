import { Link } from "react-router-dom";
import { Briefcase, UserCircle, ArrowRight, Zap } from "lucide-react";

const RoleSelect = () => {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 mb-6">
            <div className="w-10 h-10 rounded-lg gradient-primary flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-2xl font-bold text-foreground">SmartRecruit</span>
          </div>
          <h1 className="text-4xl font-bold text-foreground mb-3">Welcome Back</h1>
          <p className="text-muted-foreground text-lg">Select your role to continue</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          <Link
            to="/business"
            className="group stat-card flex flex-col items-center text-center p-8 rounded-xl hover:border-primary/30 transition-all duration-300 animate-fade-in"
            style={{ animationDelay: "0.1s" }}
          >
            <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
              <Briefcase className="w-8 h-8 text-primary-foreground" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Business / HR</h2>
            <p className="text-muted-foreground text-sm mb-6">
              Post jobs, create assessments, and manage candidates
            </p>
            <span className="inline-flex items-center gap-1 text-primary font-medium text-sm group-hover:gap-2 transition-all">
              Continue <ArrowRight className="w-4 h-4" />
            </span>
          </Link>

          <Link
            to="/candidate"
            className="group stat-card flex flex-col items-center text-center p-8 rounded-xl hover:border-primary/30 transition-all duration-300 animate-fade-in"
            style={{ animationDelay: "0.2s" }}
          >
            <div className="w-16 h-16 rounded-2xl gradient-success flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300">
              <UserCircle className="w-8 h-8 text-primary-foreground" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-2">Candidate</h2>
            <p className="text-muted-foreground text-sm mb-6">
              Take assessments, view results, and track applications
            </p>
            <span className="inline-flex items-center gap-1 text-success font-medium text-sm group-hover:gap-2 transition-all">
              Continue <ArrowRight className="w-4 h-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RoleSelect;
