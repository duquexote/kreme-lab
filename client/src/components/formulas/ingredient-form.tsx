import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Edit, Plus } from "lucide-react";

// Esquema para ingredientes
const ingredientSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  description: z.string().optional(),
  inciName: z.string().min(1, "Nome INCI é obrigatório"),
  quantity: z.coerce.number().min(0, "Quantidade deve ser um número positivo"),
  unit: z.string().min(1, "Unidade é obrigatória"),
  price: z.coerce.number().min(0, "Preço deve ser um número positivo"),
  type: z.string().min(1, "Tipo é obrigatório"),
});

export type IngredientFormValues = z.infer<typeof ingredientSchema>;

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

interface IngredientFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  ingredient?: Ingredient | null;
}

export default function IngredientForm({ onSuccess, onCancel, ingredient }: IngredientFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const isEdit = !!ingredient;
  
  // Lista de unidades
  const unitOptions = [
    { value: "g", label: "Gramas (g)" },
    { value: "kg", label: "Quilogramas (kg)" },
    { value: "ml", label: "Mililitros (ml)" },
    { value: "l", label: "Litros (l)" },
    { value: "un", label: "Unidades (un)" },
  ];
  
  // Lista de tipos
  const typeOptions = [
    { value: "AGUA", label: "Água" },
    { value: "ATIVOS_ESPECIAIS", label: "Ativos Especiais" },
    { value: "CONSERVANTE", label: "Conservante" },
    { value: "EMOLIENTE", label: "Emoliente" },
    { value: "EMULSIONANTE", label: "Emulsionante" },
    { value: "ESSENCIA", label: "Essência" },
    { value: "ESFOLIANTE", label: "Esfoliante" },
    { value: "FILTRO_SOLAR", label: "Filtro Solar" },
    { value: "TENSOATIVO", label: "Tensoativo" },
    { value: "OUTRO", label: "Outro" },
  ];
  
  // Inicializar formulário
  const form = useForm<IngredientFormValues>({
    resolver: zodResolver(ingredientSchema),
    defaultValues: {
      name: "",
      description: "",
      inciName: "",
      quantity: 0,
      unit: "g",
      price: 0,
      type: "",
      ...ingredient,
    },
  });
  
  // Mutation para criar/editar ingrediente
  const ingredientMutation = useMutation({
    mutationFn: async (data: IngredientFormValues) => {
      const response = await apiRequest(
        isEdit ? "PUT" : "POST", 
        isEdit ? `/api/ingredients/${ingredient?.id}` : "/api/ingredients", 
        data
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: isEdit ? "Ingrediente atualizado" : "Ingrediente criado",
        description: isEdit 
          ? "O ingrediente foi atualizado com sucesso" 
          : "O ingrediente foi criado com sucesso",
        variant: "default",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/ingredients'] });
      
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: any) => {
      toast({
        title: isEdit ? "Erro ao atualizar ingrediente" : "Erro ao criar ingrediente",
        description: error.message || "Ocorreu um erro ao processar sua solicitação",
        variant: "destructive",
      });
    },
  });
  
  // Definir valores iniciais para edição
  useEffect(() => {
    if (ingredient) {
      Object.entries(ingredient).forEach(([key, value]) => {
        if (value !== undefined && key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') {
          form.setValue(key as any, value);
        }
      });
    }
  }, [ingredient, form]);
  
  // Envio do formulário
  const onSubmit = (data: IngredientFormValues) => {
    ingredientMutation.mutate(data);
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome</FormLabel>
              <FormControl>
                <Input placeholder="Nome da matéria prima" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Descrição</FormLabel>
              <FormControl>
                <Textarea 
                  placeholder="Descrição da matéria prima" 
                  {...field} 
                  value={field.value || ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="inciName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>INCI Name</FormLabel>
              <FormControl>
                <Input placeholder="Nome INCI" {...field} />
              </FormControl>
              <FormDescription>
                Nome padronizado internacional do ingrediente
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="quantity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Quantidade</FormLabel>
                <FormControl>
                  <Input type="number" step="0.01" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="unit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Unidade</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma unidade" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {unitOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <FormField
            control={form.control}
            name="price"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Preço (R$)</FormLabel>
                <FormControl>
                  <Input 
                    type="number" 
                    step="0.01" 
                    {...field} 
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          
          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                >
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um tipo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {typeOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        
        <div className="flex justify-end space-x-2 pt-4">
          {onCancel && (
            <Button 
              type="button" 
              variant="outline" 
              onClick={onCancel}
              disabled={ingredientMutation.isPending}
            >
              Cancelar
            </Button>
          )}
          <Button 
            type="submit" 
            disabled={ingredientMutation.isPending}
            className="flex items-center gap-2"
          >
            {ingredientMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {isEdit ? "Atualizando..." : "Criando..."}
              </>
            ) : (
              <>
                {isEdit ? (
                  <>
                    <Edit className="h-4 w-4" />
                    Atualizar
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" />
                    Criar
                  </>
                )}
              </>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}