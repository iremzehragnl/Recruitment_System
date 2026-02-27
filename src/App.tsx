import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import RoleSelect from "./pages/RoleSelect";
import BusinessLayout from "./components/BusinessLayout";
import BusinessDashboard from "./pages/business/Dashboard";
import CreateJob from "./pages/business/CreateJob";
import AssessmentBuilder from "./pages/business/AssessmentBuilder";
import Applicants from "./pages/business/Applicants";
import Analytics from "./pages/business/Analytics";
import CandidateDashboard from "./pages/candidate/CandidateDashboard";
import TakeAssessment from "./pages/candidate/TakeAssessment";
import Results from "./pages/candidate/Results";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const BusinessPage = ({ children }: { children: React.ReactNode }) => (
  <BusinessLayout>{children}</BusinessLayout>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<RoleSelect />} />
          <Route path="/business" element={<BusinessPage><BusinessDashboard /></BusinessPage>} />
          <Route path="/business/create-job" element={<BusinessPage><CreateJob /></BusinessPage>} />
          <Route path="/business/assessments" element={<BusinessPage><AssessmentBuilder /></BusinessPage>} />
          <Route path="/business/applicants" element={<BusinessPage><Applicants /></BusinessPage>} />
          <Route path="/business/analytics" element={<BusinessPage><Analytics /></BusinessPage>} />
          <Route path="/business/settings" element={<BusinessPage><div className="text-muted-foreground">Settings page coming soon...</div></BusinessPage>} />
          <Route path="/candidate" element={<CandidateDashboard />} />
          <Route path="/candidate/assessment" element={<TakeAssessment />} />
          <Route path="/candidate/results" element={<Results />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
