import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import BusinessLayout from "./components/BusinessLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import BusinessDashboard from "./pages/business/Dashboard";
import CreateJob from "./pages/business/CreateJob";
import Jobs from "./pages/business/Jobs";
import AssessmentBuilder from "./pages/business/AssessmentBuilder";
import Applicants from "./pages/business/Applicants";
import Analytics from "./pages/business/Analytics";
import Settings from "./pages/business/Settings";
import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import CandidateJobs from "./pages/candidate/Jobs";
import TakeAssessment from "./pages/candidate/TakeAssessment";
import Results from "./pages/candidate/Results";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import Apply from "./pages/Apply";
import NotFound from "./pages/NotFound";
import { AuthProvider, useAuth } from "./lib/auth-context";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

const BusinessPage = ({ children }: { children: React.ReactNode }) => (
  <BusinessLayout>{children}</BusinessLayout>
);

const RootRedirect = () => {
  const { user, isLoading, isAuthenticated } = useAuth();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-sm text-muted-foreground">Loading...</div>
      </div>
    );
  }
  if (!isAuthenticated || !user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "BUSINESS" ? "/business" : "/candidate"} replace />;
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<RootRedirect />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/apply/:slug" element={<Apply />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            <Route
              path="/business"
              element={
                <ProtectedRoute role="BUSINESS">
                  <BusinessPage>
                    <BusinessDashboard />
                  </BusinessPage>
                </ProtectedRoute>
              }
            />
            <Route
              path="/business/create-job"
              element={
                <ProtectedRoute role="BUSINESS">
                  <BusinessPage>
                    <CreateJob />
                  </BusinessPage>
                </ProtectedRoute>
              }
            />
            <Route
              path="/business/jobs"
              element={
                <ProtectedRoute role="BUSINESS">
                  <BusinessPage>
                    <Jobs />
                  </BusinessPage>
                </ProtectedRoute>
              }
            />
            <Route
              path="/business/jobs/:jobId/assessment"
              element={
                <ProtectedRoute role="BUSINESS">
                  <BusinessPage>
                    <AssessmentBuilder />
                  </BusinessPage>
                </ProtectedRoute>
              }
            />
            <Route
              path="/business/assessments"
              element={<Navigate to="/business/jobs" replace />}
            />
            <Route
              path="/business/applicants"
              element={
                <ProtectedRoute role="BUSINESS">
                  <BusinessPage>
                    <Applicants />
                  </BusinessPage>
                </ProtectedRoute>
              }
            />
            <Route
              path="/business/analytics"
              element={
                <ProtectedRoute role="BUSINESS">
                  <BusinessPage>
                    <Analytics />
                  </BusinessPage>
                </ProtectedRoute>
              }
            />
            <Route
              path="/business/settings"
              element={
                <ProtectedRoute role="BUSINESS">
                  <BusinessPage>
                    <Settings />
                  </BusinessPage>
                </ProtectedRoute>
              }
            />

            <Route
              path="/candidate"
              element={
                <ProtectedRoute role="CANDIDATE">
                  <CandidateDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/jobs"
              element={
                <ProtectedRoute role="CANDIDATE">
                  <CandidateJobs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/assessment"
              element={
                <ProtectedRoute role="CANDIDATE">
                  <TakeAssessment />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/results"
              element={
                <ProtectedRoute role="CANDIDATE">
                  <Results />
                </ProtectedRoute>
              }
            />
            <Route
              path="/candidate/settings"
              element={
                <ProtectedRoute role="CANDIDATE">
                  <Settings />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
