import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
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
import { Loader2, Image } from "lucide-react";

// Product schema
const productSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  description: z.string().optional(),
  volume: z.coerce.number().positive("Volume deve ser positivo"),
  volumeUnit: z.enum(["ML", "L", "G", "KG"], {
    required_error: "Selecione uma unidade",
  }),
  quantity: z.coerce.number().int().positive("Quantidade deve ser um número inteiro positivo"),
  packagingId: z.string().uuid("Selecione uma embalagem válida"),
});

export type ProductFormValues = z.infer<typeof productSchema>;

interface Packaging {
  id: string;
  name: string;
  material: string;
  capacity: number;
  capacityUnit: string;
  imageUrl?: string | null;
}

interface ProductFormProps {
  projectId: string;
  onSuccess?: () => void;
  onCancel?: () => void;
  defaultValues?: Partial<ProductFormValues>;
  productId?: string;
  isEdit?: boolean;
}

export function ProductForm({ 
  projectId, 
  onSuccess, 
  onCancel, 
  defaultValues,
  productId,
  isEdit = false
}: ProductFormProps) {
  const { toast } = useToast();
  
  // Get packagings for select
  const { data: packagings = [], isLoading: isLoadingPackagings } = useQuery<Packaging[]>({
    queryKey: ['/api/packagings'],
  });
  
  // Initialize form
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      description: "",
      volume: 0,
      volumeUnit: "ML",
      quantity: 0,
      ...defaultValues,
    },
  });
  
  // Create/Update product mutation
  const productMutation = useMutation({
    mutationFn: async (data: ProductFormValues) => {
      const response = await apiRequest(
        isEdit ? "PUT" : "POST", 
        isEdit 
          ? `/api/products/${productId}` 
          : `/api/projects/${projectId}/products`, 
        data
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: isEdit ? "Produto atualizado" : "Produto adicionado",
        description: isEdit 
          ? "O produto foi atualizado com sucesso" 
          : "O produto foi adicionado ao projeto",
      });
      
      // Invalidate project products query
      queryClient.invalidateQueries({ queryKey: [`/api/projects/${projectId}/products`] });
      
      if (onSuccess) {
        onSuccess();
      }
    },
    onError: (error: any) => {
      toast({
        title: isEdit ? "Erro ao atualizar produto" : "Erro ao adicionar produto",
        description: error.message || "Ocorreu um erro ao processar sua solicitação",
        variant: "destructive",
      });
    },
  });
  
  // Get selected packaging
  const selectedPackagingId = form.watch("packagingId");
  const selectedPackaging = packagings.find(p => p.id === selectedPackagingId);
  
  // Form submission handler
  const onSubmit = (data: ProductFormValues) => {
    productMutation.mutate(data);
  };
  
  const isLoading = isLoadingPackagings || productMutation.isPending;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEdit ? "Editar Produto" : "Adicionar Produto"}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Produto</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do produto" {...field} />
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
                      placeholder="Descreva o produto brevemente" 
                      {...field} 
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="volume"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Volume</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="Volume do produto" 
                        {...field}
                        onChange={(e) => field.onChange(parseFloat(e.target.value))} 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="volumeUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unidade</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a unidade" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="ML">Mililitros (mL)</SelectItem>
                        <SelectItem value="L">Litros (L)</SelectItem>
                        <SelectItem value="G">Gramas (g)</SelectItem>
                        <SelectItem value="KG">Quilogramas (kg)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <FormField
              control={form.control}
              name="quantity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quantidade</FormLabel>
                  <FormControl>
                    <Input 
                      type="number" 
                      placeholder="Quantidade a ser produzida" 
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value))} 
                    />
                  </FormControl>
                  <FormDescription>
                    Número total de unidades a serem produzidas
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="packagingId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Embalagem</FormLabel>
                  <Select
                    disabled={isLoadingPackagings}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione uma embalagem" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {packagings.map((packaging) => (
                        <SelectItem key={packaging.id} value={packaging.id}>
                          {packaging.name} - {packaging.capacity}{packaging.capacityUnit}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Display selected packaging preview if available */}
            {selectedPackaging && (
              <div className="mt-4 p-4 bg-gray-50 rounded-md">
                <h4 className="font-medium mb-2">Embalagem selecionada:</h4>
                <div className="flex items-center space-x-4">
                  <div className="bg-gray-200 rounded-md w-16 h-16 flex items-center justify-center flex-shrink-0">
                    {selectedPackaging.imageUrl ? (
                      <img 
                        src={selectedPackaging.imageUrl} 
                        alt={selectedPackaging.name} 
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <Image className="h-8 w-8 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{selectedPackaging.name}</p>
                    <p className="text-sm text-gray-600">Material: {selectedPackaging.material}</p>
                    <p className="text-sm text-gray-600">
                      Capacidade: {selectedPackaging.capacity} {selectedPackaging.capacityUnit}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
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
                    {isEdit ? "Atualizando..." : "Adicionando..."}
                  </>
                ) : (
                  isEdit ? "Atualizar Produto" : "Adicionar Produto"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default ProductForm;
