import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Loader2, Filter, User } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import StatusBadge from "@/components/shared/status-badge";

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  client: {
    id: string;
    name: string;
  };
  manager?: {
    id: string;
    name: string;
  };
  seller: {
    id: string;
    name: string;
  };
  updatedAt: string;
}

interface Client {
  id: string;
  name: string;
}

interface KanbanColumn {
  id: string;
  title: string;
  status: string;
  projects: Project[];
}

export function KanbanBoard() {
  const [selectedClient, setSelectedClient] = useState<string>("all");
  
  // Fetch projects
  const { data: projects = [], isLoading: isLoadingProjects } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
  });
  
  // Fetch clients for filter
  const { data: clients = [], isLoading: isLoadingClients } = useQuery<Client[]>({
    queryKey: ['/api/clients'],
  });
  
  // Filter projects by client
  const filteredProjects = selectedClient === "all" 
    ? projects 
    : projects.filter(project => project.client.id === selectedClient);
  
  // Get initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  // Define kanban columns
  const columns: KanbanColumn[] = [
    { 
      id: "sales", 
      title: "Vendas", 
      status: "SALES", 
      projects: filteredProjects.filter(p => p.status === "SALES") 
    },
    { 
      id: "formula", 
      title: "Desenvolvimento de Fórmulas", 
      status: "FORMULA_DEVELOPMENT", 
      projects: filteredProjects.filter(p => p.status === "FORMULA_DEVELOPMENT") 
    },
    { 
      id: "design", 
      title: "Design", 
      status: "DESIGN", 
      projects: filteredProjects.filter(p => p.status === "DESIGN") 
    },
    { 
      id: "anvisa", 
      title: "ANVISA", 
      status: "ANVISA_NOTIFICATION", 
      projects: filteredProjects.filter(p => p.status === "ANVISA_NOTIFICATION") 
    },
    { 
      id: "production", 
      title: "Produção", 
      status: "PRODUCTION", 
      projects: filteredProjects.filter(p => p.status === "PRODUCTION") 
    },
    { 
      id: "labeling", 
      title: "Rotulagem", 
      status: "LABELING", 
      projects: filteredProjects.filter(p => p.status === "LABELING") 
    },
    { 
      id: "shipping", 
      title: "Expedição", 
      status: "SHIPPING", 
      projects: filteredProjects.filter(p => p.status === "SHIPPING") 
    },
  ];
  
  return (
    <Card className="overflow-hidden">
      <CardHeader className="border-b border-gray-200 flex flex-row items-center justify-between p-4">
        <CardTitle className="text-lg font-medium text-gray-900">Status dos Projetos</CardTitle>
        <div className="flex space-x-2">
          <Select 
            value={selectedClient} 
            onValueChange={setSelectedClient}
          >
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Todos os Clientes" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os Clientes</SelectItem>
              {clients.map(client => (
                <SelectItem key={client.id} value={client.id}>{client.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-4 overflow-x-auto">
        {isLoadingProjects || isLoadingClients ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="inline-flex space-x-4 min-w-full pb-2">
            {columns.map(column => (
              <div key={column.id} className="w-72 flex-shrink-0">
                <div className="bg-gray-100 rounded-md p-2 mb-3">
                  <h3 className="text-sm font-medium text-gray-900 mb-1">{column.title}</h3>
                  <div className="text-xs text-gray-500">{column.projects.length} projetos</div>
                </div>
                
                <ScrollArea className="h-[600px] pr-3">
                  <div className="space-y-3">
                    {column.projects.length === 0 ? (
                      <div className="bg-white border border-dashed border-gray-300 rounded-md p-3 text-center text-gray-500 text-sm">
                        Nenhum projeto nesta etapa
                      </div>
                    ) : (
                      column.projects.map(project => (
                        <div 
                          key={project.id}
                          className="bg-white border border-gray-200 rounded-md p-3 shadow-sm hover:shadow transition-shadow"
                        >
                          <div className="flex justify-between items-start">
                            <StatusBadge status={project.status as any} />
                            <div className="text-gray-500">
                              <span className="text-xs">
                                {new Date(project.updatedAt).toLocaleDateString('pt-BR')}
                              </span>
                            </div>
                          </div>
                          <h4 className="font-medium text-sm mt-2 line-clamp-2">{project.name}</h4>
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                            {project.description || `Cliente: ${project.client.name}`}
                          </p>
                          <div className="mt-3 flex items-center justify-between">
                            <div className="flex -space-x-1">
                              {project.seller && (
                                <Avatar className="h-6 w-6 border-2 border-white bg-primary-500">
                                  <AvatarFallback className="text-xs text-white">
                                    {getInitials(project.seller.name)}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                            </div>
                            <Button 
                              variant="link" 
                              size="sm" 
                              className="text-xs px-0 h-6 text-primary-600"
                              asChild
                            >
                              <Link href={`/projects/${project.id}`}>Ver detalhes</Link>
                            </Button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default KanbanBoard;
