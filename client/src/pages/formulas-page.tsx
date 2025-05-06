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
import { Loader2, Search, FlaskRound, Eye } from "lucide-react";
import StatusBadge from "@/components/shared/status-badge";
import FormulaEditor from "@/components/formulas/formula-editor";

interface Formula {
  id: string;
  name: string;
  version: number;
  status: string;
  totalCost: number;
  product: {
    id: string;
    name: string;
    project: {
      id: string;
      name: string;
    }
  };
  creator: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function FormulasPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewFormulaId, setViewFormulaId] = useState<string | null>(null);
  
  // Get formulas
  const { data: formulas = [], isLoading } = useQuery<Formula[]>({
    queryKey: ['/api/formulas'],
  });
  
  // Filter formulas
  const filteredFormulas = formulas.filter((formula) => {
    return formula.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      formula.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      formula.product.project.name.toLowerCase().includes(searchQuery.toLowerCase());
  });
  
  const handleViewFormula = (id: string) => {
    setViewFormulaId(id);
  };
  
  return (
    <Layout>
      <div className="flex flex-col space-y-6">
        {/* Page title */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Fórmulas</h1>
            <p className="mt-1 text-sm text-gray-500">Gerenciar fórmulas de produtos</p>
          </div>
        </div>
        
        {/* Search bar */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Buscar fórmulas por nome, produto ou projeto..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
        
        {/* Formulas list */}
        <Card>
          <CardHeader className="p-4 border-b border-gray-200">
            <CardTitle>Lista de Fórmulas</CardTitle>
            <CardDescription>Todas as fórmulas no sistema</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredFormulas.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhuma fórmula encontrada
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
                      <TableHead>Custo Total</TableHead>
                      <TableHead>Criador</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredFormulas.map((formula) => (
                      <TableRow key={formula.id}>
                        <TableCell className="font-medium">{formula.name}</TableCell>
                        <TableCell>{formula.product.name}</TableCell>
                        <TableCell>{formula.product.project.name}</TableCell>
                        <TableCell>{formula.version}</TableCell>
                        <TableCell>
                          <StatusBadge status={formula.status as any} />
                        </TableCell>
                        <TableCell>R$ {formula.totalCost.toFixed(2)}</TableCell>
                        <TableCell>{formula.creator.name}</TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() => handleViewFormula(formula.id)}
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
      
      {/* View Formula Dialog */}
      <Dialog open={!!viewFormulaId} onOpenChange={(open) => !open && setViewFormulaId(null)}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Fórmula</DialogTitle>
          </DialogHeader>
          {viewFormulaId && (
            <FormulaEditor 
              formulaId={viewFormulaId} 
              readOnly 
            />
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
