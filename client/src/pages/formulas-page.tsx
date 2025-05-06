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
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog";
import { Loader2, Search, FlaskRound, Eye, PlusCircle, Database } from "lucide-react";
import StatusBadge from "@/components/shared/status-badge";
import FormulaEditor from "@/components/formulas/formula-editor";
import IngredientForm from "@/components/formulas/ingredient-form";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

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

interface Ingredient {
  id: string;
  name: string;
  description: string;
  inciName: string;
  quantity: number;
  unit: string;
  price: number;
  type: string;
  createdAt: string;
  updatedAt: string;
}

export default function FormulasPage() {
  const [activeTab, setActiveTab] = useState<string>("formulas");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewFormulaId, setViewFormulaId] = useState<string | null>(null);
  const [isAddIngredientOpen, setIsAddIngredientOpen] = useState(false);
  const [editIngredient, setEditIngredient] = useState<Ingredient | null>(null);
  
  // Get formulas
  const { data: formulas = [], isLoading: isLoadingFormulas } = useQuery<Formula[]>({
    queryKey: ['/api/formulas'],
  });
  
  // Get ingredients
  const { data: ingredients = [], isLoading: isLoadingIngredients } = useQuery<Ingredient[]>({
    queryKey: ['/api/ingredients'],
  });
  
  // Filter formulas
  const filteredFormulas = formulas.filter((formula) => {
    if (activeTab !== "formulas") return false;
    return formula.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      formula.product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      formula.product.project.name.toLowerCase().includes(searchQuery.toLowerCase());
  });
  
  // Filter ingredients
  const filteredIngredients = ingredients.filter((ingredient) => {
    if (activeTab !== "ingredients") return false;
    return ingredient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ingredient.inciName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ingredient.type.toLowerCase().includes(searchQuery.toLowerCase());
  });
  
  const handleViewFormula = (id: string) => {
    setViewFormulaId(id);
  };
  
  const handleEditIngredient = (ingredient: Ingredient) => {
    setEditIngredient(ingredient);
    setIsAddIngredientOpen(true);
  };
  
  const closeAddIngredientDialog = () => {
    setIsAddIngredientOpen(false);
    setEditIngredient(null);
  };
  
  return (
    <Layout>
      <div className="flex flex-col space-y-6">
        {/* Page title */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {activeTab === "formulas" ? "Fórmulas" : "Matérias Primas"}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {activeTab === "formulas" 
                ? "Gerenciar fórmulas de produtos" 
                : "Gerenciar matérias primas para fórmulas"}
            </p>
          </div>
          <div className="mt-4 md:mt-0">
            {activeTab === "ingredients" ? (
              <Button
                onClick={() => setIsAddIngredientOpen(true)}
                className="flex items-center gap-2"
              >
                <PlusCircle className="h-4 w-4" />
                Nova Matéria Prima
              </Button>
            ) : (
              <Button
                onClick={() => {/* Implementar criação de fórmula */}}
                className="flex items-center gap-2"
              >
                <PlusCircle className="h-4 w-4" />
                Nova Fórmula
              </Button>
            )}
          </div>
        </div>
        
        {/* Tabs */}
        <Tabs 
          defaultValue="formulas" 
          value={activeTab} 
          onValueChange={setActiveTab}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="formulas" className="flex items-center gap-2">
              <FlaskRound className="h-4 w-4" />
              Fórmulas
            </TabsTrigger>
            <TabsTrigger value="ingredients" className="flex items-center gap-2">
              <Database className="h-4 w-4" />
              Matérias Primas
            </TabsTrigger>
          </TabsList>
          
          {/* Search bar */}
          <Card>
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  placeholder={activeTab === "formulas" 
                    ? "Buscar fórmulas por nome, produto ou projeto..." 
                    : "Buscar matérias primas por nome, INCI name ou tipo..."}
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </CardContent>
          </Card>
          
          <TabsContent value="formulas">
            {/* Formulas list */}
            <Card>
              <CardHeader className="p-4 border-b border-gray-200">
                <CardTitle>Lista de Fórmulas</CardTitle>
                <CardDescription>Todas as fórmulas no sistema</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {isLoadingFormulas ? (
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
          </TabsContent>
          
          <TabsContent value="ingredients">
            {/* Ingredients list */}
            <Card>
              <CardHeader className="p-4 border-b border-gray-200">
                <CardTitle>Lista de Matérias Primas</CardTitle>
                <CardDescription>Todas as matérias primas disponíveis no sistema</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
                {isLoadingIngredients ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : filteredIngredients.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    Nenhuma matéria prima encontrada
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Nome</TableHead>
                          <TableHead>INCI Name</TableHead>
                          <TableHead>Tipo</TableHead>
                          <TableHead>Quantidade</TableHead>
                          <TableHead>Unidade</TableHead>
                          <TableHead>Preço (R$)</TableHead>
                          <TableHead>Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredIngredients.map((ingredient) => (
                          <TableRow key={ingredient.id}>
                            <TableCell className="font-medium">{ingredient.name}</TableCell>
                            <TableCell>{ingredient.inciName}</TableCell>
                            <TableCell>{ingredient.type}</TableCell>
                            <TableCell>{ingredient.quantity}</TableCell>
                            <TableCell>{ingredient.unit}</TableCell>
                            <TableCell>R$ {ingredient.price.toFixed(2)}</TableCell>
                            <TableCell>
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="flex items-center gap-2"
                                onClick={() => handleEditIngredient(ingredient)}
                              >
                                <Eye className="h-3 w-3" />
                                Editar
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
        </Tabs>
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
      
      {/* Add/Edit Ingredient Dialog */}
      <Dialog open={isAddIngredientOpen} onOpenChange={closeAddIngredientDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editIngredient ? "Editar Matéria Prima" : "Adicionar Matéria Prima"}
            </DialogTitle>
          </DialogHeader>
          <IngredientForm 
            onSuccess={closeAddIngredientDialog}
            onCancel={closeAddIngredientDialog}
            ingredient={editIngredient}
          />
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
