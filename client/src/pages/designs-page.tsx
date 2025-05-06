import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import { Loader2, Search, Eye, Download } from "lucide-react";
import StatusBadge from "@/components/shared/status-badge";
import DesignUploader from "@/components/designs/design-uploader";

interface Design {
  id: string;
  name: string;
  version: number;
  status: string;
  mockupUrl: string | null;
  labelFileUrl: string | null;
  product: {
    id: string;
    name: string;
    project: {
      id: string;
      name: string;
    }
  };
  designer: {
    id: string;
    name: string;
  };
  createdAt: string;
  approvalDate: string | null;
}

export default function DesignsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewDesignId, setViewDesignId] = useState<string | null>(null);
  
  // Get designs
  const { data: designs = [], isLoading } = useQuery<Design[]>({
    queryKey: ['/api/designs'],
  });
  
  // Filter designs
  const filteredDesigns = designs.filter((design) => {
    return design.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      design.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      design.product.project.name.toLowerCase().includes(searchQuery.toLowerCase());
  });
  
  const handleViewDesign = (id: string) => {
    setViewDesignId(id);
  };
  
  // Format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('pt-BR');
  };
  
  return (
    <Layout>
      <div className="flex flex-col space-y-6">
        {/* Page title */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Designs</h1>
            <p className="mt-1 text-sm text-gray-500">Gerenciar designs de produtos</p>
          </div>
        </div>
        
        {/* Search bar */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Buscar designs por nome, produto ou projeto..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
        
        {/* Designs list */}
        <Card>
          <CardHeader className="p-4 border-b border-gray-200">
            <CardTitle>Lista de Designs</CardTitle>
            <CardDescription>Todos os designs no sistema</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredDesigns.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhum design encontrado
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>Produto</TableHead>
                      <TableHead>Projeto</TableHead>
                      <TableHead>Versão</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Designer</TableHead>
                      <TableHead>Aprovação</TableHead>
                      <TableHead>Mockup</TableHead>
                      <TableHead>Rótulo</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDesigns.map((design) => (
                      <TableRow key={design.id}>
                        <TableCell className="font-medium">{design.name}</TableCell>
                        <TableCell>{design.product.name}</TableCell>
                        <TableCell>{design.product.project.name}</TableCell>
                        <TableCell>{design.version}</TableCell>
                        <TableCell>
                          <StatusBadge status={design.status as any} />
                        </TableCell>
                        <TableCell>{design.designer.name}</TableCell>
                        <TableCell>{formatDate(design.approvalDate)}</TableCell>
                        <TableCell>
                          {design.mockupUrl ? (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="flex items-center gap-2"
                              asChild
                            >
                              <a href={design.mockupUrl} target="_blank" rel="noopener noreferrer">
                                <Download className="h-3 w-3" />
                                Ver
                              </a>
                            </Button>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          {design.labelFileUrl ? (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="flex items-center gap-2"
                              asChild
                            >
                              <a href={design.labelFileUrl} target="_blank" rel="noopener noreferrer">
                                <Download className="h-3 w-3" />
                                Ver
                              </a>
                            </Button>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() => handleViewDesign(design.id)}
                          >
                            <Eye className="h-3 w-3" />
                            Visualizar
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
      
      {/* View Design Dialog */}
      <Dialog open={!!viewDesignId} onOpenChange={(open) => !open && setViewDesignId(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Design</DialogTitle>
          </DialogHeader>
          {viewDesignId && (
            <DesignUploader 
              designId={viewDesignId} 
              readOnly 
            />
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
