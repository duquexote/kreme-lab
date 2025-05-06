import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout/layout";
import StatsCard from "@/components/dashboard/stats-card";
import ProjectList from "@/components/dashboard/project-list";
import NotificationList from "@/components/dashboard/notification-list";
import KanbanBoard from "@/components/dashboard/kanban-board";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import ProjectForm from "@/components/projects/project-form";

interface DashboardStats {
  totalProjects: number;
  inProgress: number;
  completed: number;
  pending: number;
  totalClients: number;
}

export default function DashboardPage() {
  const [isNewProjectDialogOpen, setIsNewProjectDialogOpen] = useState(false);
  
  // Fetch dashboard stats
  const { data: stats = { 
    totalProjects: 0, 
    inProgress: 0, 
    completed: 0, 
    pending: 0,
    totalClients: 0
  }, isLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/stats/dashboard'],
  });
  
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
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="mt-1 text-sm text-gray-500">Visão geral dos projetos e atividades</p>
          </div>
        </div>
        
        {/* Stats overview */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <StatsCard 
            type="projects" 
            value={stats.totalProjects} 
            label="Total de Projetos" 
            href="/projects" 
          />
          <StatsCard 
            type="inProgress" 
            value={stats.inProgress} 
            label="Em Andamento" 
            href="/projects?status=in_progress" 
            linkText="Ver detalhes" 
          />
          <StatsCard 
            type="completed" 
            value={stats.completed} 
            label="Concluídos" 
            href="/projects?status=completed" 
            linkText="Ver histórico" 
          />
          <StatsCard 
            type="pending" 
            value={stats.pending} 
            label="Aprovações Pendentes" 
            href="/projects?status=pending" 
            linkText="Revisar agora" 
          />
        </div>
        
        {/* Project list and notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ProjectList />
          <NotificationList />
        </div>
        
        {/* Kanban board */}
        <KanbanBoard />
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
