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
import { Loader2, Search, Eye } from "lucide-react";
import StatusBadge from "@/components/shared/status-badge";

interface LabelingRecord {
  id: string;
  batchNumber: string;
  quantity: number;
  startDate: string;
  endDate: string | null;
  status: string;
  project: {
    id: string;
    name: string;
  };
  product: {
    id: string;
    name: string;
  };
  operator: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function LabelingPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewLabelingId, setViewLabelingId] = useState<string | null>(null);
  
  // Get labeling records
  const { data: labelingRecords = [], isLoading } = useQuery<LabelingRecord[]>({
    queryKey: ['/api/labeling'],
  });
  
  // Filter records
  const filteredRecords = labelingRecords.filter((record) => {
    return record.batchNumber.includes(searchQuery) ||
      record.project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.product.name.toLowerCase().includes(searchQuery.toLowerCase());
  });
  
  const handleViewLabeling = (id: string) => {
    setViewLabelingId(id);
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
            <h1 className="text-2xl font-bold text-gray-900">Rotulagem</h1>
            <p className="mt-1 text-sm text-gray-500">Gerenciar registros de rotulagem</p>
          </div>
        </div>
        
        {/* Search bar */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Buscar registros por número de lote, projeto ou produto..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
        
        {/* Labeling records list */}
        <Card>
          <CardHeader className="p-4 border-b border-gray-200">
            <CardTitle>Lista de Registros de Rotulagem</CardTitle>
            <CardDescription>Todos os registros de rotulagem no sistema</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredRecords.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhum registro de rotulagem encontrado
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Lote</TableHead>
                      <TableHead>Projeto</TableHead>
                      <TableHead>Produto</TableHead>
                      <TableHead>Quantidade</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Início</TableHead>
                      <TableHead>Término</TableHead>
                      <TableHead>Operador</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecords.map((record) => (
                      <TableRow key={record.id}>
                        <TableCell className="font-medium">{record.batchNumber}</TableCell>
                        <TableCell>{record.project.name}</TableCell>
                        <TableCell>{record.product.name}</TableCell>
                        <TableCell>{record.quantity}</TableCell>
                        <TableCell>
                          <StatusBadge status={record.status as any} />
                        </TableCell>
                        <TableCell>{formatDate(record.startDate)}</TableCell>
                        <TableCell>{formatDate(record.endDate)}</TableCell>
                        <TableCell>{record.operator.name}</TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() => handleViewLabeling(record.id)}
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
      
      {/* View Labeling Dialog */}
      <Dialog open={!!viewLabelingId} onOpenChange={(open) => !open && setViewLabelingId(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Registro de Rotulagem</DialogTitle>
          </DialogHeader>
          <div className="mt-4">
            {/* Labeling details would be rendered here */}
            <p className="text-center text-gray-500">
              Detalhes do registro de rotulagem selecionado
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
