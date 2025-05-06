import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import AuthPage from "@/pages/auth-page";
import DashboardPage from "@/pages/dashboard-page";
import ProjectsPage from "@/pages/projects-page";
import ProjectDetailsPage from "@/pages/project-details-page";
import ClientsPage from "@/pages/clients-page";
import PackagingsPage from "@/pages/packagings-page";
import FormulasPage from "@/pages/formulas-page";
import DesignsPage from "@/pages/designs-page";
import AnvisaPage from "@/pages/anvisa-page";
import ProductionPage from "@/pages/production-page";
import LabelingPage from "@/pages/labeling-page";
import ShippingPage from "@/pages/shipping-page";
import ReportsPage from "@/pages/reports-page";
import { ProtectedRoute } from "./lib/protected-route";
import { AuthProvider } from "./hooks/use-auth";
import { NotificationProvider } from "./hooks/use-notifications";

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/" component={DashboardPage} />
      <ProtectedRoute path="/projects" component={ProjectsPage} />
      <ProtectedRoute path="/projects/:id" component={ProjectDetailsPage} />
      <ProtectedRoute path="/clients" component={ClientsPage} />
      <ProtectedRoute path="/packagings" component={PackagingsPage} allowedRoles={["ADMIN", "PROJECT_MANAGER", "SELLER", "LAB_TECHNICIAN", "DESIGNER"]} />
      <ProtectedRoute path="/formulas" component={FormulasPage} allowedRoles={["ADMIN", "PROJECT_MANAGER", "LAB_TECHNICIAN"]} />
      <ProtectedRoute path="/designs" component={DesignsPage} allowedRoles={["ADMIN", "PROJECT_MANAGER", "DESIGNER"]} />
      <ProtectedRoute path="/anvisa" component={AnvisaPage} allowedRoles={["ADMIN", "PROJECT_MANAGER", "ANVISA_NOTIFIER"]} />
      <ProtectedRoute path="/production" component={ProductionPage} allowedRoles={["ADMIN", "PROJECT_MANAGER", "PRODUCTION"]} />
      <ProtectedRoute path="/labeling" component={LabelingPage} allowedRoles={["ADMIN", "PROJECT_MANAGER", "LABELING"]} />
      <ProtectedRoute path="/shipping" component={ShippingPage} allowedRoles={["ADMIN", "PROJECT_MANAGER", "SHIPPING"]} />
      <ProtectedRoute path="/reports" component={ReportsPage} allowedRoles={["ADMIN", "PROJECT_MANAGER"]} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NotificationProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </NotificationProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
