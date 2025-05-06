import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { insertFormulaSchema, insertFormulaIngredientSchema } from "@shared/schema";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Plus, Trash2, Save, FlaskRound } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import StatusBadge from "@/components/shared/status-badge";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { format } from "date-fns";

// Enhanced formula schema
const formulaSchema = insertFormulaSchema.extend({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  description: z.string().optional(),
});

// Enhanced formula ingredient schema
const formulaIngredientSchema = insertFormulaIngredientSchema.extend({
  ingredientId: z.string().min(1, "Selecione um ingrediente"),
  percentage: z.number().min(0, "Porcentagem deve ser positiva").max(100, "Porcentagem não pode exceder 100%"),
});

// Extract types from schemas
type FormulaFormData = z.infer<typeof formulaSchema>;
type IngredientFormData = z.infer<typeof formulaIngredientSchema>;

interface FormulaEditorProps {
  formulaId?: string;
  productId?: string;
  isEdit?: boolean;
  defaultValues?: Partial<FormulaFormData>;
  onSuccess?: () => void;
  onCancel?: () => void;
  readOnly?: boolean;
}

export default function FormulaEditor({
  formulaId,
  productId,
  isEdit = false,
  defaultValues = {
    productId: "",
    creatorId: "",
    status: "DRAFT",
    version: 1,
    totalCost: 0,
  },
  onSuccess,
  onCancel,
  readOnly = false,
}: FormulaEditorProps) {
  const { toast } = useToast();
  const [ingredients, setIngredients] = useState<any[]>([]);
  const [selectedIngredient, setSelectedIngredient] = useState<any>(null);
  const [percentage, setPercentage] = useState<string>("");
  const [totalPercentage, setTotalPercentage] = useState<number>(0);
  
  // Setup formula form
  const form = useForm<FormulaFormData>({
    resolver: zodResolver(formulaSchema),
    defaultValues,
  });
  
  // Get products for selection
  const { data: products = [] } = useQuery({
    queryKey: ['/api/products'],
    enabled: !readOnly && !isEdit && !productId,
  });
  
  // Get all ingredients
  const { data: allIngredients = [] } = useQuery({
    queryKey: ['/api/ingredients'],
    enabled: !readOnly,
  });
  
  // Get formula data if in edit/view mode
  const { data: formulaData, isLoading: isLoadingFormula } = useQuery({
    queryKey: ['/api/formulas', formulaId],
    enabled: !!formulaId,
  });
  
  // Get formula ingredients if in edit/view mode
  const { data: formulaIngredients = [], isLoading: isLoadingIngredients } = useQuery({
    queryKey: ['/api/formulas', formulaId, 'ingredients'],
    enabled: !!formulaId,
  });
  
  // Set form values when formula data is loaded
  useEffect(() => {
    if (formulaData) {
      form.reset(formulaData);
    } else if (productId) {
      form.setValue('productId', productId);
    }
  }, [formulaData, form, productId]);
  
  // Load formula ingredients when available
  useEffect(() => {
    if (formulaIngredients?.length > 0) {
      setIngredients(formulaIngredients);
      
      // Calculate total percentage
      const total = formulaIngredients.reduce((sum, item) => sum + item.percentage, 0);
      setTotalPercentage(total);
    }
  }, [formulaIngredients]);
  
  // Create formula mutation
  const createMutation = useMutation({
    mutationFn: async (data: FormulaFormData) => {
      const res = await apiRequest('POST', '/api/formulas', data);
      return await res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Fórmula criada com sucesso",
        description: "Agora você pode adicionar ingredientes",
        variant: "success",
      });
      
      // Save the ingredients if any
      if (ingredients.length > 0) {
        saveIngredients(data.id);
      } else {
        queryClient.invalidateQueries({ queryKey: ['/api/formulas'] });
        if (onSuccess) onSuccess();
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar fórmula",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Update formula mutation
  const updateMutation = useMutation({
    mutationFn: async (data: FormulaFormData) => {
      const res = await apiRequest('PATCH', `/api/formulas/${formulaId}`, data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Fórmula atualizada com sucesso",
        description: "As informações da fórmula foram atualizadas",
        variant: "success",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/formulas'] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar fórmula",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Add ingredient to formula mutation
  const addIngredientMutation = useMutation({
    mutationFn: async (data: IngredientFormData) => {
      const res = await apiRequest('POST', `/api/formulas/${formulaId}/ingredients`, data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/formulas', formulaId, 'ingredients'] });
      setSelectedIngredient(null);
      setPercentage("");
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao adicionar ingrediente",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Remove ingredient from formula mutation
  const removeIngredientMutation = useMutation({
    mutationFn: async ({ formulaId, ingredientId }: { formulaId: string; ingredientId: string }) => {
      const res = await apiRequest('DELETE', `/api/formulas/${formulaId}/ingredients/${ingredientId}`);
      return res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/formulas', formulaId, 'ingredients'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao remover ingrediente",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Save all ingredients (used when creating a new formula)
  const saveIngredients = async (newFormulaId: string) => {
    try {
      // Add all ingredients one by one
      const promises = ingredients.map(ingredient => {
        return addIngredientMutation.mutateAsync({
          formulaId: newFormulaId,
          ingredientId: ingredient.id || ingredient.ingredientId,
          percentage: ingredient.percentage,
          grams: ingredient.grams,
          cost: ingredient.cost,
        });
      });
      
      await Promise.all(promises);
      
      queryClient.invalidateQueries({ queryKey: ['/api/formulas'] });
      if (onSuccess) onSuccess();
    } catch (error: any) {
      toast({
        title: "Erro ao salvar ingredientes",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    }
  };
  
  // Form submission handler
  const onSubmit = (data: FormulaFormData) => {
    // Add calculated total cost
    const formulaWithCost = {
      ...data,
      totalCost: ingredients.reduce((sum, item) => sum + item.cost, 0),
    };
    
    if (isEdit && formulaId) {
      updateMutation.mutate(formulaWithCost);
    } else {
      createMutation.mutate(formulaWithCost);
    }
  };
  
  // Add new ingredient to local state
  const handleAddIngredient = () => {
    if (!selectedIngredient || !percentage) return;
    
    const percentageValue = parseFloat(percentage);
    if (isNaN(percentageValue) || percentageValue <= 0 || percentageValue > 100) {
      toast({
        title: "Porcentagem inválida",
        description: "A porcentagem deve ser maior que 0 e menor ou igual a 100",
        variant: "destructive",
      });
      return;
    }
    
    // Find ingredient details
    const ingredientData = allIngredients.find(i => i.id === selectedIngredient);
    if (!ingredientData) return;
    
    // Calculate grams based on 100g batch
    const grams = percentageValue;
    // Calculate cost based on price per kg
    const cost = (grams / 1000) * ingredientData.pricePerKg;
    
    const newIngredient = {
      id: selectedIngredient,
      ingredientId: selectedIngredient,
      name: ingredientData.name,
      inci: ingredientData.inci,
      percentage: percentageValue,
      grams,
      cost,
      pricePerKg: ingredientData.pricePerKg,
    };
    
    // Check if this ingredient already exists
    const exists = ingredients.some(i => 
      (i.id === selectedIngredient) || (i.ingredientId === selectedIngredient)
    );
    
    if (exists) {
      toast({
        title: "Ingrediente já adicionado",
        description: "Este ingrediente já está na fórmula",
        variant: "destructive",
      });
      return;
    }
    
    // Add to local state
    setIngredients([...ingredients, newIngredient]);
    setTotalPercentage(totalPercentage + percentageValue);
    
    // If editing an existing formula, immediately save to database
    if (formulaId) {
      addIngredientMutation.mutate({
        formulaId,
        ingredientId: selectedIngredient,
        percentage: percentageValue,
        grams,
        cost,
      });
    } else {
      // Reset selection
      setSelectedIngredient(null);
      setPercentage("");
    }
  };
  
  // Remove ingredient
  const handleRemoveIngredient = (index: number, ingredientId: string) => {
    const ingredientToRemove = ingredients[index];
    
    // Remove from UI immediately
    const newIngredients = [...ingredients];
    newIngredients.splice(index, 1);
    setIngredients(newIngredients);
    setTotalPercentage(totalPercentage - ingredientToRemove.percentage);
    
    // If editing an existing formula, remove from database
    if (formulaId) {
      removeIngredientMutation.mutate({ 
        formulaId, 
        ingredientId
      });
    }
  };
  
  // Loading state
  const isLoading = isLoadingFormula || isLoadingIngredients || 
    createMutation.isPending || updateMutation.isPending ||
    addIngredientMutation.isPending || removeIngredientMutation.isPending;
  
  // Format date for display
  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "-";
    return format(new Date(dateString), 'dd/MM/yyyy');
  };
  
  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {readOnly && formulaData && (
                  <>
                    <div className="col-span-1 md:col-span-2">
                      <h3 className="text-lg font-medium">Informações Gerais</h3>
                      <Separator className="my-3" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Produto</p>
                      <p className="text-base">{formulaData.product?.name || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Projeto</p>
                      <p className="text-base">{formulaData.product?.project?.name || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Status</p>
                      <StatusBadge status={formulaData.status as any} className="mt-1" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Versão</p>
                      <p className="text-base">{formulaData.version}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Criador</p>
                      <p className="text-base">{formulaData.creator?.name || "-"}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Custo Total</p>
                      <p className="text-base">R$ {formulaData.totalCost.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Data de Criação</p>
                      <p className="text-base">{formatDate(formulaData.createdAt)}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-500">Amostra Produzida</p>
                      <p className="text-base">{formulaData.sampleProduced ? "Sim" : "Não"}</p>
                    </div>
                    {formulaData.sampleSentDate && (
                      <div>
                        <p className="text-sm font-medium text-gray-500">Data de Envio da Amostra</p>
                        <p className="text-base">{formatDate(formulaData.sampleSentDate)}</p>
                      </div>
                    )}
                    {formulaData.approvalDate && (
                      <div>
                        <p className="text-sm font-medium text-gray-500">Data de Aprovação</p>
                        <p className="text-base">{formatDate(formulaData.approvalDate)}</p>
                      </div>
                    )}
                  </>
                )}
                
                {!readOnly && (
                  <FormField
                    control={form.control}
                    name="productId"
                    render={({ field }) => (
                      <FormItem className="col-span-1 md:col-span-2">
                        <FormLabel>Produto</FormLabel>
                        <FormControl>
                          <Select
                            disabled={isLoading || !!productId || isEdit}
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o produto" />
                            </SelectTrigger>
                            <SelectContent>
                              {products.map((product: any) => (
                                <SelectItem key={product.id} value={product.id}>
                                  {product.name} ({product.project?.name})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                
                {/* Name */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da Fórmula</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Digite o nome da fórmula"
                          {...field}
                          disabled={readOnly || isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                {!readOnly && (
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <FormControl>
                          <Select
                            disabled={isLoading}
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o status" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="DRAFT">Rascunho</SelectItem>
                              <SelectItem value="SAMPLE_PRODUCED">Amostra Produzida</SelectItem>
                              <SelectItem value="SAMPLE_SENT">Amostra Enviada</SelectItem>
                              <SelectItem value="APPROVED">Aprovado</SelectItem>
                              <SelectItem value="REJECTED">Rejeitado</SelectItem>
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                
                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className="col-span-1 md:col-span-2">
                      <FormLabel>Descrição</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Digite a descrição da fórmula"
                          {...field}
                          value={field.value || ""}
                          disabled={readOnly || isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
          
          {/* Ingredients Section */}
          <Card>
            <CardHeader className="p-4 border-b border-gray-200">
              <CardTitle>Ingredientes</CardTitle>
              <CardDescription>
                Ingredientes da fórmula (Total: {totalPercentage.toFixed(2)}%)
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              {!readOnly && (
                <div className="flex flex-wrap gap-4 mb-6">
                  <div className="w-full md:w-60">
                    <label className="text-sm font-medium">Ingrediente</label>
                    <Select
                      value={selectedIngredient}
                      onValueChange={setSelectedIngredient}
                      disabled={isLoading}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um ingrediente" />
                      </SelectTrigger>
                      <SelectContent>
                        {allIngredients.map((ingredient: any) => (
                          <SelectItem key={ingredient.id} value={ingredient.id}>
                            {ingredient.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="w-full md:w-40">
                    <label className="text-sm font-medium">Porcentagem (%)</label>
                    <Input
                      type="number"
                      min="0.01"
                      max="100"
                      step="0.01"
                      value={percentage}
                      onChange={(e) => setPercentage(e.target.value)}
                      placeholder="0.00"
                      disabled={isLoading}
                    />
                  </div>
                  
                  <div className="self-end">
                    <Button
                      type="button"
                      onClick={handleAddIngredient}
                      className="flex items-center gap-2"
                      disabled={isLoading || !selectedIngredient || !percentage}
                    >
                      <Plus className="h-4 w-4" />
                      Adicionar
                    </Button>
                  </div>
                </div>
              )}
              
              {/* Ingredients List */}
              {ingredients.length === 0 ? (
                <div className="text-center py-6 text-gray-500">
                  Nenhum ingrediente adicionado
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[250px]">Ingrediente</TableHead>
                        <TableHead>INCI</TableHead>
                        <TableHead>Porcentagem (%)</TableHead>
                        <TableHead>Gramas (g)</TableHead>
                        <TableHead>Custo (R$)</TableHead>
                        {!readOnly && <TableHead>Ações</TableHead>}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {ingredients.map((ingredient, index) => (
                        <TableRow key={index}>
                          <TableCell className="font-medium">{ingredient.name}</TableCell>
                          <TableCell>{ingredient.inci}</TableCell>
                          <TableCell>{ingredient.percentage.toFixed(2)}%</TableCell>
                          <TableCell>{ingredient.grams.toFixed(2)}g</TableCell>
                          <TableCell>R$ {ingredient.cost.toFixed(2)}</TableCell>
                          {!readOnly && (
                            <TableCell>
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() => handleRemoveIngredient(index, ingredient.id || ingredient.ingredientId)}
                                disabled={isLoading}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          )}
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell colSpan={2} className="font-bold text-right">
                          Total
                        </TableCell>
                        <TableCell className="font-bold">{totalPercentage.toFixed(2)}%</TableCell>
                        <TableCell className="font-bold">{totalPercentage.toFixed(2)}g</TableCell>
                        <TableCell className="font-bold">
                          R$ {ingredients.reduce((sum, i) => sum + i.cost, 0).toFixed(2)}
                        </TableCell>
                        {!readOnly && <TableCell></TableCell>}
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
          
          {!readOnly && (
            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isLoading}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isEdit ? "Atualizar" : "Cadastrar"} Fórmula
              </Button>
            </div>
          )}
        </form>
      </Form>
    </div>
  );
}