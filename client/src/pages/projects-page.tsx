import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import Layout from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import ProjectForm from "@/components/projects/project-form";
import StatusBadge from "@/components/shared/status-badge";
import { Loader2, Plus, Search, Filter } from "lucide-react";

interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  priority: string;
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
  startDate: string;
  expectedEndDate?: string;
  completedDate?: string;
  createdAt: string;
  updatedAt: string;
}

export default function ProjectsPage() {
  const [isNewProjectDialogOpen, setIsNewProjectDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  // Get projects
  const { data: projects = [], isLoading } = useQuery<Project[]>({
    queryKey: ['/api/projects'],
  });
  
  // Filter projects
  const filteredProjects = projects.filter((project) => {
    // Filter by search query
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (project.description?.toLowerCase().includes(searchQuery.toLowerCase()) || false);
    
    // Filter by status
    const matchesStatus = statusFilter === "all" || project.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });
  
  // Format date for display
  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('pt-BR');
  };
  
  // Get priority display
  const getPriorityDisplay = (priority: string) => {
    const priorityMap: Record<string, { label: string, className: string }> = {
      LOW: { label: "Baixa", className: "bg-blue-100 text-blue-800" },
      MEDIUM: { label: "Média", className: "bg-green-100 text-green-800" },
      HIGH: { label: "Alta", className: "bg-yellow-100 text-yellow-800" },
      URGENT: { label: "Urgente", className: "bg-red-100 text-red-800" },
    };
    
    return priorityMap[priority] || { label: priority, className: "bg-gray-100 text-gray-800" };
  };
  
  const handleNewProject = () => {
    setIsNewProjectDialogOpen(true);
  };
  
  const handleProjectCreated = () => {
    setIsNewProjectDialogOpen(false);
  };
  
  return (
    <Layout onNewProject={handleNewProject}>
      <div className="flex flex-col space-y-6">
        {/* Page title */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Projetos</h1>
            <p className="mt-1 text-sm text-gray-500">Gerenciar todos os projetos</p>
          </div>
          
          <div className="mt-4 md:mt-0">
            <Button 
              className="flex items-center gap-2"
              onClick={handleNewProject}
            >
              <Plus className="h-4 w-4" />
              Novo Projeto
            </Button>
          </div>
        </div>
        
        {/* Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder="Buscar projetos..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-gray-400" />
                <Select 
                  value={statusFilter} 
                  onValueChange={setStatusFilter}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filtrar por status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Todos os status</SelectItem>
                    <SelectItem value="SALES">Vendas</SelectItem>
                    <SelectItem value="FORMULA_DEVELOPMENT">Desenvolvimento de Fórmula</SelectItem>
                    <SelectItem value="DESIGN">Design</SelectItem>
                    <SelectItem value="ANVISA_NOTIFICATION">Notificação ANVISA</SelectItem>
                    <SelectItem value="PRODUCTION">Produção</SelectItem>
                    <SelectItem value="LABELING">Rotulagem</SelectItem>
                    <SelectItem value="SHIPPING">Expedição</SelectItem>
                    <SelectItem value="COMPLETED">Concluído</SelectItem>
                    <SelectItem value="CANCELLED">Cancelado</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Projects list */}
        <Card>
          <CardHeader className="p-4 border-b border-gray-200">
            <CardTitle>Lista de Projetos</CardTitle>
            <CardDescription>Todos os projetos cadastrados no sistema</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhum projeto encontrado
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Projeto</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Prioridade</TableHead>
                      <TableHead>Início</TableHead>
                      <TableHead>Previsão</TableHead>
                      <TableHead>Responsável</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProjects.map((project) => (
                      <TableRow key={project.id}>
                        <TableCell className="font-medium">{project.name}</TableCell>
                        <TableCell>{project.client?.name || 'Cliente não encontrado'}</TableCell>
                        <TableCell>
                          <StatusBadge status={project.status as any} />
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityDisplay(project.priority).className}`}>
                            {getPriorityDisplay(project.priority).label}
                          </span>
                        </TableCell>
                        <TableCell>{formatDate(project.startDate)}</TableCell>
                        <TableCell>{formatDate(project.expectedEndDate)}</TableCell>
                        <TableCell>{project.manager?.name || '-'}</TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            asChild
                          >
                            <Link href={`/projects/${project.id}`}>Detalhes</Link>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* New Project Dialog */}
      <Dialog open={isNewProjectDialogOpen} onOpenChange={setIsNewProjectDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Novo Projeto</DialogTitle>
          </DialogHeader>
          <ProjectForm onSuccess={handleProjectCreated} onCancel={() => setIsNewProjectDialogOpen(false)} />
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
