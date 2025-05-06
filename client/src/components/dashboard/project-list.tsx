import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import StatusBadge from "@/components/shared/status-badge";
import { Loader2 } from "lucide-react";

interface Project {
  id: string;
  name: string;
  status: string;
  client: {
    id: string;
    name: string;
  };
  updatedAt: string;
  progress?: number;
}

export function ProjectList() {
  // Fetch recent projects
  const { data: projects, isLoading, isError } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
  });
  
  // Helper function to determine project progress
  const getProjectProgress = (status: string) => {
    const statusMap: Record<string, number> = {
      "SALES": 10,
      "FORMULA_DEVELOPMENT": 25,
      "DESIGN": 40,
      "ANVISA_NOTIFICATION": 55,
      "PRODUCTION": 70,
      "LABELING": 85,
      "SHIPPING": 95,
      "COMPLETED": 100,
      "CANCELLED": 0
    };
    
    return statusMap[status] || 0;
  };
  
  // Helper to format the date
  const formatDate = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    
    // If the date is today, show "hoje"
    if (date.toDateString() === now.toDateString()) {
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `hoje às ${hours}:${minutes}`;
    }
    
    // If the date is yesterday, show "ontem"
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    if (date.toDateString() === yesterday.toDateString()) {
      return "ontem";
    }
    
    // Otherwise, show the date in dd/mm/yyyy format
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };
  
  return (
    <Card className="col-span-1 lg:col-span-2">
      <CardHeader className="border-b border-gray-200 flex flex-row items-center justify-between p-4">
        <CardTitle className="text-lg font-medium text-gray-900">Projetos Recentes</CardTitle>
        <Button
          variant="link"
          className="text-sm text-primary-600 hover:text-primary-800 p-0"
          asChild
        >
          <Link href="/projects">Ver todos</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-4">
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : isError ? (
          <div className="text-center py-8 text-red-500">
            Erro ao carregar projetos
          </div>
        ) : projects && projects.length > 0 ? (
          <div className="flow-root">
            <ul className="-my-5 divide-y divide-gray-200">
              {projects.slice(0, 4).map((project) => (
                <li key={project.id} className="py-4">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <StatusBadge status={project.status as any} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {project.name}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        Atualizado {formatDate(project.updatedAt)}
                      </p>
                    </div>
                    <div>
                      <div className="h-2 w-24 bg-gray-200 rounded-full">
                        <div 
                          className="h-2 bg-primary-600 rounded-full" 
                          style={{ width: `${getProjectProgress(project.status)}%` }}
                        ></div>
                      </div>
                      <p className="mt-1 text-xs text-gray-500 text-right">
                        {getProjectProgress(project.status)}% concluído
                      </p>
                    </div>
                    <div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="inline-flex items-center text-primary-600 bg-primary-50 hover:bg-primary-100"
                        asChild
                      >
                        <Link href={`/projects/${project.id}`}>Detalhes</Link>
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            Nenhum projeto encontrado
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default ProjectList;
