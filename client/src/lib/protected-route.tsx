import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";
import { Redirect, Route } from "wouter";

interface ProtectedRouteProps {
  path: string;
  component: React.FC;
  allowedRoles?: string[];
}

export function ProtectedRoute({
  path,
  component: Component,
  allowedRoles
}: ProtectedRouteProps) {
  const { user, isLoading } = useAuth();

  return (
    <Route path={path}>
      {
        (params) => {
          if (isLoading) {
            return (
              <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            );
          }

          // If user is not logged in, redirect to auth page
          if (!user) {
            return <Redirect to="/auth" />;
          }

          // If there are allowed roles specified and user doesn't have one of them
          if (allowedRoles && !allowedRoles.includes(user.role)) {
            return (
              <div className="flex flex-col items-center justify-center min-h-screen">
                <h1 className="text-2xl font-bold mb-2">Acesso Restrito</h1>
                <p className="text-muted-foreground">
                  Você não tem permissão para acessar esta página.
                </p>
              </div>
            );
          }

          // If all checks pass, render the component
          return <Component {...params} />;
        }
      }
    </Route>
  );
}
