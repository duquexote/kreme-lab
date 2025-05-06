import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

// Packaging schema
const packagingSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  description: z.string().optional().nullable(),
  material: z.string().min(2, "Material deve ser informado"),
  capacity: z.coerce.number().positive("Capacidade deve ser um número positivo"),
  capacityUnit: z.enum(["ML", "L", "G", "KG"], {
    required_error: "Selecione uma unidade",
  }),
  price: z.coerce.number().positive("Preço deve ser um número positivo"),
  supplier: z.string().optional().nullable(),
  imageUrl: z.string().url("URL da imagem inválida").optional().nullable(),
  height: z.coerce.number().positive("Altura deve ser um número positivo").optional().nullable(),
  width: z.coerce.number().positive("Largura deve ser um número positivo").optional().nullable(),
  depth: z.coerce.number().positive("Profundidade deve ser um número positivo").optional().nullable(),
  labelWidth: z.coerce.number().positive("Largura do rótulo deve ser um número positivo").optional().nullable(),
  labelHeight: z.coerce.number().positive("Altura do rótulo deve ser um número positivo").optional().nullable(),
  stock: z.coerce.number().nonnegative("Estoque não pode ser negativo").default(0),
  active: z.boolean().default(true),
});

export type PackagingFormValues = z.infer<typeof packagingSchema>;

interface PackagingFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  defaultValues?: Partial<PackagingFormValues>;
  packagingId?: string;
  isEdit?: boolean;
}

export function PackagingForm({ 
  onSuccess, 
  onCancel, 
  defaultValues,
  packagingId,
  isEdit = false
}: PackagingFormProps) {
  const { toast } = useToast();
  
  // Initialize form
  const form = useForm<PackagingFormValues>({
    resolver: zodResolver(packagingSchema),
    defaultValues: {
      name: "",
      material: "",
      capacity: 0,
      capacityUnit: "ML",
      price: 0,
      stock: 0,
      active: true,
      ...defaultValues,
    },
  });
  
  // Create/Edit packaging mutation
  const mutation = useMutation({
    mutationFn: async (data: PackagingFormValues) => {
      const response = await apiRequest(
        isEdit ? "PUT" : "POST", 
        isEdit ? `/api/packagings/${packagingId}` : "/api/packagings", 
        data
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: isEdit ? "Embalagem atualizada" : "Embalagem criada",
        description: isEdit 
          ? "A embalagem foi atualizada com sucesso" 
          : "A embalagem foi criada com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/packagings'] });
      
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: any) => {
      toast({
        title: isEdit ? "Erro ao atualizar embalagem" : "Erro ao criar embalagem",
        description: error.message || "Ocorreu um erro ao processar sua solicitação",
        variant: "destructive",
      });
    },
  });
  
  // Set form values if editing
  useEffect(() => {
    if (defaultValues && Object.keys(defaultValues).length > 0) {
      Object.entries(defaultValues).forEach(([key, value]) => {
        if (value !== undefined) {
          form.setValue(key as any, value);
        }
      });
    }
  }, [defaultValues, form]);
  
  // Form submission handler
  const onSubmit = (data: PackagingFormValues) => {
    mutation.mutate(data);
  };
  
  const isLoading = mutation.isPending;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEdit ? "Editar Embalagem" : "Nova Embalagem"}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome da Embalagem</FormLabel>
                    <FormControl>
                      <Input placeholder="Nome da embalagem" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="material"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Material</FormLabel>
                    <FormControl>
                      <Input placeholder="Ex: Plástico, Vidro, Alumínio" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descrição</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Descrição da embalagem" 
                      {...field} 
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Capacidade</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.01"
                        placeholder="Capacidade" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="capacityUnit"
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
                        <SelectItem value="ML">ML</SelectItem>
                        <SelectItem value="L">L</SelectItem>
                        <SelectItem value="G">G</SelectItem>
                        <SelectItem value="KG">KG</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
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
                        placeholder="0.00" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="supplier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fornecedor</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="Nome do fornecedor" 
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
                name="stock"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Estoque</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        placeholder="0" 
                        {...field} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="imageUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>URL da Imagem</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="https://..." 
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormDescription>
                    URL de uma imagem da embalagem
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <h3 className="text-lg font-medium mt-8 mb-4">Dimensões</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Altura (mm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1"
                        placeholder="0" 
                        {...field}
                        value={field.value === null ? "" : field.value}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="width"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Largura (mm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1"
                        placeholder="0" 
                        {...field}
                        value={field.value === null ? "" : field.value}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="depth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profundidade (mm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1"
                        placeholder="0" 
                        {...field}
                        value={field.value === null ? "" : field.value}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <h3 className="text-lg font-medium mt-8 mb-4">Dimensões do Rótulo</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="labelWidth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Largura do Rótulo (mm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1"
                        placeholder="0" 
                        {...field}
                        value={field.value === null ? "" : field.value}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="labelHeight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Altura do Rótulo (mm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        step="0.1"
                        placeholder="0" 
                        {...field}
                        value={field.value === null ? "" : field.value}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className="flex justify-end space-x-2">
              {onCancel && (
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={onCancel}
                  disabled={isLoading}
                >
                  Cancelar
                </Button>
              )}
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {isEdit ? "Atualizando..." : "Criando..."}
                  </>
                ) : (
                  isEdit ? "Atualizar Embalagem" : "Criar Embalagem"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default PackagingForm;