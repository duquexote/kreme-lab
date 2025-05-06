import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/layout/layout";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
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
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import StatusBadge from "@/components/shared/status-badge";
import CommentSection from "@/components/shared/comment-section";
import Timeline from "@/components/projects/timeline";
import ProjectForm from "@/components/projects/project-form";
import ProductForm from "@/components/projects/product-form";
import { 
  Loader2, 
  Edit, 
  Plus, 
  ArrowLeft,
  AlertTriangle,
  Clipboard,
  Package,
  FlaskConical,
  PaintBucket,
  Building2,
  Hammer,
  Tag,
  Truck
} from "lucide-react";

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

interface Product {
  id: string;
  name: string;
  description: string;
  volume: number;
  volumeUnit: string;
  quantity: number;
  status: string;
  packaging: {
    id: string;
    name: string;
    material: string;
  };
  approvedFormula?: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function ProjectDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isEditProjectDialogOpen, setIsEditProjectDialogOpen] = useState(false);
  const [isAddProductDialogOpen, setIsAddProductDialogOpen] = useState(false);
  const [isCancelProjectDialogOpen, setIsCancelProjectDialogOpen] = useState(false);
  const [isAdvanceStageDialogOpen, setIsAdvanceStageDialogOpen] = useState(false);
  
  // Get project details
  const { data: project, isLoading: isLoadingProject } = useQuery<Project>({
    queryKey: [`/api/projects/${id}`],
    enabled: !!id,
  });
  
  // Get project products
  const { data: products = [], isLoading: isLoadingProducts } = useQuery<Product[]>({
    queryKey: [`/api/projects/${id}/products`],
    enabled: !!id,
  });
  
  // Cancel project mutation
  const cancelProjectMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("PUT", `/api/projects/${id}`, {
        status: "CANCELLED"
      });
    },
    onSuccess: () => {
      toast({
        title: "Projeto cancelado",
        description: "O projeto foi cancelado com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${id}`] });
      setIsCancelProjectDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao cancelar projeto",
        description: error.message || "Ocorreu um erro ao cancelar o projeto",
        variant: "destructive",
      });
    },
  });
  
  // Advance project stage mutation
  const advanceProjectStageMutation = useMutation({
    mutationFn: async () => {
      // Get next stage based on current status
      const nextStageMap: Record<string, string> = {
        "SALES": "FORMULA_DEVELOPMENT",
        "FORMULA_DEVELOPMENT": "DESIGN",
        "DESIGN": "ANVISA_NOTIFICATION",
        "ANVISA_NOTIFICATION": "PRODUCTION",
        "PRODUCTION": "LABELING",
        "LABELING": "SHIPPING",
        "SHIPPING": "COMPLETED"
      };
      
      const nextStage = nextStageMap[project?.status || ""] || "";
      
      if (!nextStage) {
        throw new Error("Não é possível avançar deste estágio");
      }
      
      return await apiRequest("PUT", `/api/projects/${id}`, {
        status: nextStage,
        ...(nextStage === "COMPLETED" ? { completedDate: new Date().toISOString() } : {})
      });
    },
    onSuccess: () => {
      toast({
        title: "Projeto avançado",
        description: "O estágio do projeto foi avançado com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${id}`] });
      setIsAdvanceStageDialogOpen(false);
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao avançar projeto",
        description: error.message || "Ocorreu um erro ao avançar o estágio do projeto",
        variant: "destructive",
      });
    },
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
  
  // Get stage icon
  const getStageIcon = (stage: string) => {
    const icons: Record<string, JSX.Element> = {
      "SALES": <Clipboard className="h-8 w-8 text-blue-500" />,
      "FORMULA_DEVELOPMENT": <FlaskConical className="h-8 w-8 text-yellow-500" />,
      "DESIGN": <PaintBucket className="h-8 w-8 text-indigo-500" />,
      "ANVISA_NOTIFICATION": <Building2 className="h-8 w-8 text-red-500" />,
      "PRODUCTION": <Hammer className="h-8 w-8 text-orange-500" />,
      "LABELING": <Tag className="h-8 w-8 text-purple-500" />,
      "SHIPPING": <Truck className="h-8 w-8 text-green-500" />,
    };
    
    return icons[stage] || null;
  };
  
  // Handle edit project
  const handleEditProject = () => {
    setIsEditProjectDialogOpen(true);
  };
  
  // Handle add product
  const handleAddProduct = () => {
    setIsAddProductDialogOpen(true);
  };
  
  // Check if project can be advanced
  const canAdvanceStage = (status: string) => {
    return ["SALES", "FORMULA_DEVELOPMENT", "DESIGN", "ANVISA_NOTIFICATION", "PRODUCTION", "LABELING", "SHIPPING"].includes(status);
  };
  
  // Prepare project form default values
  const getProjectDefaultValues = () => {
    if (!project) return {};
    
    return {
      name: project.name,
      description: project.description,
      clientId: project.client.id,
      priority: project.priority,
      managerId: project.manager?.id,
      expectedEndDate: project.expectedEndDate ? new Date(project.expectedEndDate).toISOString().split('T')[0] : undefined,
    };
  };
  
  // Handle project update success
  const handleProjectUpdated = () => {
    setIsEditProjectDialogOpen(false);
    queryClient.invalidateQueries({ queryKey: [`/api/projects/${id}`] });
  };
  
  // Handle product creation success
  const handleProductCreated = () => {
    setIsAddProductDialogOpen(false);
    queryClient.invalidateQueries({ queryKey: [`/api/projects/${id}/products`] });
  };
  
  // Navigate to product details
  const navigateToProduct = (productId: string) => {
    navigate(`/projects/${id}/products/${productId}`);
  };
  
  if (isLoadingProject) {
    return (
      <Layout>
        <div className="flex justify-center items-center h-full">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }
  
  if (!project) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center h-full">
          <AlertTriangle className="h-12 w-12 text-amber-500 mb-4" />
          <h1 className="text-2xl font-bold mb-2">Projeto não encontrado</h1>
          <p className="text-muted-foreground mb-4">
            O projeto que você está procurando não existe ou foi removido.
          </p>
          <Button onClick={() => navigate("/projects")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Voltar para Projetos
          </Button>
        </div>
      </Layout>
    );
  }
  
  return (
    <Layout>
      <div className="flex flex-col space-y-6">
        {/* Project header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <Button 
              variant="outline" 
              size="icon"
              onClick={() => navigate("/projects")}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <p className="text-sm text-gray-500">Cliente: {project.client.name}</p>
                <Separator orientation="vertical" className="h-4" />
                <StatusBadge status={project.status as any} />
              </div>
            </div>
          </div>
          
          <div className="mt-4 md:mt-0 flex flex-wrap items-center gap-2">
            {project.status !== "CANCELLED" && project.status !== "COMPLETED" && (
              <>
                <Button 
                  variant="outline" 
                  className="flex items-center gap-2"
                  onClick={handleEditProject}
                >
                  <Edit className="h-4 w-4" />
                  Editar
                </Button>
                
                {canAdvanceStage(project.status) && (
                  <Button 
                    className="flex items-center gap-2"
                    onClick={() => setIsAdvanceStageDialogOpen(true)}
                  >
                    Avançar Estágio
                  </Button>
                )}
                
                <Button 
                  variant="destructive" 
                  className="flex items-center gap-2"
                  onClick={() => setIsCancelProjectDialogOpen(true)}
                >
                  Cancelar Projeto
                </Button>
              </>
            )}
          </div>
        </div>
        
        {/* Project details */}
        <Card>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Descrição</h3>
                <p className="text-sm text-gray-900">{project.description || "Sem descrição"}</p>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Datas</h3>
                <div className="space-y-1">
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">Início:</span> {formatDate(project.startDate)}
                  </p>
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">Previsão:</span> {formatDate(project.expectedEndDate)}
                  </p>
                  {project.completedDate && (
                    <p className="text-sm text-gray-900">
                      <span className="font-medium">Conclusão:</span> {formatDate(project.completedDate)}
                    </p>
                  )}
                </div>
              </div>
              
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-1">Responsáveis</h3>
                <div className="space-y-1">
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">Vendedor:</span> {project.seller.name}
                  </p>
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">Gerente:</span> {project.manager?.name || "Não atribuído"}
                  </p>
                  <p className="text-sm text-gray-900">
                    <span className="font-medium">Prioridade:</span>{" "}
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityDisplay(project.priority).className}`}>
                      {getPriorityDisplay(project.priority).label}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Project content */}
        <Tabs defaultValue="products">
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="products">Produtos</TabsTrigger>
            <TabsTrigger value="timeline">Timeline</TabsTrigger>
            <TabsTrigger value="comments">Comentários</TabsTrigger>
          </TabsList>
          
          <TabsContent value="products">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-gray-200">
                <div>
                  <CardTitle>Produtos</CardTitle>
                  <CardDescription>Produtos associados a este projeto</CardDescription>
                </div>
                
                {project.status === "SALES" && (
                  <Button 
                    className="flex items-center gap-2"
                    onClick={handleAddProduct}
                  >
                    <Plus className="h-4 w-4" />
                    Adicionar Produto
                  </Button>
                )}
              </CardHeader>
              <CardContent className="p-0">
                {isLoadingProducts ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : products.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    Nenhum produto adicionado
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead>Volume</TableHead>
                          <TableHead>Quantidade</TableHead>
                          <TableHead>Embalagem</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Fórmula</TableHead>
                          <TableHead>Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products.map((product) => (
                          <TableRow key={product.id}>
                            <TableCell className="font-medium">{product.name}</TableCell>
                            <TableCell>{product.volume} {product.volumeUnit}</TableCell>
                            <TableCell>{product.quantity}</TableCell>
                            <TableCell>{product.packaging.name}</TableCell>
                            <TableCell>
                              <StatusBadge status={product.status as any} />
                            </TableCell>
                            <TableCell>
                              {product.approvedFormula ? product.approvedFormula.name : "Não aprovada"}
                            </TableCell>
                            <TableCell>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => navigateToProduct(product.id)}
                              >
                                Detalhes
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
          </TabsContent>
          
          <TabsContent value="timeline">
            <Timeline projectId={id} />
          </TabsContent>
          
          <TabsContent value="comments">
            <Card>
              <CardHeader className="p-4 border-b border-gray-200">
                <CardTitle>Comentários</CardTitle>
                <CardDescription>Discussões sobre este projeto</CardDescription>
              </CardHeader>
              <CardContent className="p-4">
                <CommentSection projectId={id} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Current stage info card */}
        <Card>
          <CardHeader className="p-4 border-b border-gray-200">
            <CardTitle>Estágio Atual</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center gap-6">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-gray-100">
                {getStageIcon(project.status)}
              </div>
              
              <div className="flex-1">
                <h3 className="text-lg font-medium text-gray-900 mb-1">
                  <StatusBadge status={project.status as any} className="text-sm mr-2" />
                  {project.status === "SALES" && "Fase de Vendas"}
                  {project.status === "FORMULA_DEVELOPMENT" && "Desenvolvimento de Fórmula"}
                  {project.status === "DESIGN" && "Design de Rótulo"}
                  {project.status === "ANVISA_NOTIFICATION" && "Notificação ANVISA"}
                  {project.status === "PRODUCTION" && "Produção"}
                  {project.status === "LABELING" && "Rotulagem"}
                  {project.status === "SHIPPING" && "Expedição"}
                  {project.status === "COMPLETED" && "Projeto Concluído"}
                  {project.status === "CANCELLED" && "Projeto Cancelado"}
                </h3>
                
                <p className="text-sm text-gray-600">
                  {project.status === "SALES" && "Nesta fase, a equipe de vendas está coletando informações sobre os produtos que o cliente deseja desenvolver."}
                  {project.status === "FORMULA_DEVELOPMENT" && "Os laboratoristas estão desenvolvendo e testando fórmulas para os produtos, produzindo amostras para aprovação."}
                  {project.status === "DESIGN" && "Designers estão criando rótulos e embalagens para os produtos aprovados pelo cliente."}
                  {project.status === "ANVISA_NOTIFICATION" && "Os produtos estão sendo notificados junto à ANVISA para liberação de comercialização."}
                  {project.status === "PRODUCTION" && "Produtos com fórmulas e designs aprovados estão em fase de produção em escala."}
                  {project.status === "LABELING" && "Os produtos produzidos estão sendo rotulados com os designs aprovados."}
                  {project.status === "SHIPPING" && "Os produtos finalizados estão sendo preparados para expedição ao cliente."}
                  {project.status === "COMPLETED" && "O projeto foi concluído com sucesso e todos os produtos foram entregues."}
                  {project.status === "CANCELLED" && "O projeto foi cancelado e não está mais ativo."}
                </p>
                
                {canAdvanceStage(project.status) && (
                  <Button
                    className="mt-4"
                    onClick={() => setIsAdvanceStageDialogOpen(true)}
                  >
                    Avançar para Próximo Estágio
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      
      {/* Edit Project Dialog */}
      <Dialog open={isEditProjectDialogOpen} onOpenChange={setIsEditProjectDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Editar Projeto</DialogTitle>
          </DialogHeader>
          <ProjectForm 
            projectId={id} 
            isEdit 
            defaultValues={getProjectDefaultValues()}
            onSuccess={handleProjectUpdated} 
            onCancel={() => setIsEditProjectDialogOpen(false)} 
          />
        </DialogContent>
      </Dialog>
      
      {/* Add Product Dialog */}
      <Dialog open={isAddProductDialogOpen} onOpenChange={setIsAddProductDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Adicionar Produto</DialogTitle>
          </DialogHeader>
          <ProductForm 
            projectId={id} 
            onSuccess={handleProductCreated} 
            onCancel={() => setIsAddProductDialogOpen(false)} 
          />
        </DialogContent>
      </Dialog>
      
      {/* Cancel Project Alert Dialog */}
      <AlertDialog open={isCancelProjectDialogOpen} onOpenChange={setIsCancelProjectDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancelar Projeto</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja cancelar este projeto? Esta ação não poderá ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => cancelProjectMutation.mutate()}
            >
              {cancelProjectMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                "Sim, cancelar projeto"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      
      {/* Advance Stage Alert Dialog */}
      <AlertDialog open={isAdvanceStageDialogOpen} onOpenChange={setIsAdvanceStageDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Avançar Estágio do Projeto</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja avançar este projeto para o próximo estágio?
              {project.status === "SALES" && " O projeto passará para a fase de Desenvolvimento de Fórmula."}
              {project.status === "FORMULA_DEVELOPMENT" && " O projeto passará para a fase de Design."}
              {project.status === "DESIGN" && " O projeto passará para a fase de Notificação ANVISA."}
              {project.status === "ANVISA_NOTIFICATION" && " O projeto passará para a fase de Produção."}
              {project.status === "PRODUCTION" && " O projeto passará para a fase de Rotulagem."}
              {project.status === "LABELING" && " O projeto passará para a fase de Expedição."}
              {project.status === "SHIPPING" && " O projeto será marcado como Concluído."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => advanceProjectStageMutation.mutate()}
            >
              {advanceProjectStageMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                "Sim, avançar estágio"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Layout>
  );
}
