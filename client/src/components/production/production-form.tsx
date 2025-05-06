import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { insertProductionRecordSchema } from "@shared/schema";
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
import { Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import StatusBadge from "@/components/shared/status-badge";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";

// Enhanced schema with better validations
const formSchema = insertProductionRecordSchema.extend({
  batchNumber: z.string().min(3, "Número do lote deve ter pelo menos 3 caracteres"),
  quantity: z.number().int().positive("Quantidade deve ser um número inteiro positivo"),
  startDate: z.string().min(1, "Data de início é obrigatória"),
  endDate: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

// Extract type from schema
type FormData = z.infer<typeof formSchema>;

interface ProductionFormProps {
  productionId?: string;
  projectId?: string;
  productId?: string;
  isEdit?: boolean;
  defaultValues?: Partial<FormData>;
  onSuccess?: () => void;
  onCancel?: () => void;
  readOnly?: boolean;
}

export default function ProductionForm({
  productionId,
  projectId,
  productId,
  isEdit = false,
  defaultValues = {
    projectId: "",
    productId: "",
    operatorId: "",
    status: "SCHEDULED",
    quantity: 0,
  },
  onSuccess,
  onCancel,
  readOnly = false,
}: ProductionFormProps) {
  const { toast } = useToast();
  
  // Setup form
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  
  // Get projects for selection
  const { data: projects = [] } = useQuery({
    queryKey: ['/api/projects'],
    enabled: !readOnly && !isEdit && !projectId,
  });
  
  // Get products for selection (filtered by project if projectId is provided)
  const { data: products = [] } = useQuery({
    queryKey: ['/api/products', projectId ? { projectId } : null],
    enabled: !readOnly && (!!projectId || isEdit) && !productId,
  });
  
  // Get users for operator selection
  const { data: users = [] } = useQuery({
    queryKey: ['/api/users', { role: 'PRODUCTION' }],
    enabled: !readOnly && !isEdit,
  });
  
  // Get production data if in edit/view mode
  const { data: productionData, isLoading: isLoadingProduction } = useQuery({
    queryKey: ['/api/production', productionId],
    enabled: !!productionId,
  });
  
  // Set form values when production data is loaded
  useEffect(() => {
    if (productionData) {
      // Format dates for the form
      const formattedData = {
        ...productionData,
        startDate: productionData.startDate ? format(new Date(productionData.startDate), 'yyyy-MM-dd') : '',
        endDate: productionData.endDate ? format(new Date(productionData.endDate), 'yyyy-MM-dd') : null,
      };
      
      form.reset(formattedData);
    } else {
      // Set project and product IDs if provided
      if (projectId) form.setValue('projectId', projectId);
      if (productId) form.setValue('productId', productId);
    }
  }, [productionData, form, projectId, productId]);
  
  // Handle project change to filter products
  const handleProjectChange = (value: string) => {
    form.setValue('projectId', value);
    form.setValue('productId', ''); // Reset product selection
  };
  
  // Create production record mutation
  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await apiRequest('POST', '/api/production', data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Registro de produção criado com sucesso",
        description: "O registro de produção foi adicionado ao sistema",
        variant: "success",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/production'] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar registro de produção",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Update production record mutation
  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await apiRequest('PATCH', `/api/production/${productionId}`, data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Registro de produção atualizado com sucesso",
        description: "As informações do registro foram atualizadas",
        variant: "success",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/production'] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar registro de produção",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Form submission handler
  const onSubmit = (data: FormData) => {
    if (isEdit && productionId) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };
  
  // Loading state
  const isLoading = isLoadingProduction || createMutation.isPending || updateMutation.isPending;
  
  // Format date for display
  const formatDate = (dateString: string | null | undefined) => {
    if (!dateString) return "-";
    return format(new Date(dateString), 'dd/MM/yyyy');
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {readOnly && productionData && (
                <>
                  <div className="col-span-1 md:col-span-2">
                    <h3 className="text-lg font-medium">Informações Gerais</h3>
                    <Separator className="my-3" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Número do Lote</p>
                    <p className="text-base">{productionData.batchNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Projeto</p>
                    <p className="text-base">{productionData.project?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Produto</p>
                    <p className="text-base">{productionData.product?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Quantidade</p>
                    <p className="text-base">{productionData.quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <StatusBadge status={productionData.status as any} className="mt-1" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Operador</p>
                    <p className="text-base">{productionData.operator?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Data de Início</p>
                    <p className="text-base">{formatDate(productionData.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Data de Término</p>
                    <p className="text-base">{formatDate(productionData.endDate)}</p>
                  </div>
                  {productionData.notes && (
                    <div className="col-span-1 md:col-span-2">
                      <p className="text-sm font-medium text-gray-500">Observações</p>
                      <p className="text-base whitespace-pre-line">{productionData.notes}</p>
                    </div>
                  )}
                </>
              )}
              
              {!readOnly && (
                <>
                  {/* Project selection */}
                  <FormField
                    control={form.control}
                    name="projectId"
                    render={({ field }) => (
                      <FormItem className="col-span-1 md:col-span-2">
                        <FormLabel>Projeto</FormLabel>
                        <FormControl>
                          <Select
                            disabled={isLoading || !!projectId || isEdit}
                            value={field.value}
                            onValueChange={handleProjectChange}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o projeto" />
                            </SelectTrigger>
                            <SelectContent>
                              {projects.map((project: any) => (
                                <SelectItem key={project.id} value={project.id}>
                                  {project.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  {/* Product selection */}
                  <FormField
                    control={form.control}
                    name="productId"
                    render={({ field }) => (
                      <FormItem className="col-span-1 md:col-span-2">
                        <FormLabel>Produto</FormLabel>
                        <FormControl>
                          <Select
                            disabled={isLoading || !form.getValues('projectId') || !!productId || isEdit}
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Selecione o produto" />
                            </SelectTrigger>
                            <SelectContent>
                              {products.map((product: any) => (
                                <SelectItem key={product.id} value={product.id}>
                                  {product.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </>
              )}
              
              {/* Batch Number */}
              <FormField
                control={form.control}
                name="batchNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número do Lote</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o número do lote"
                        {...field}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Quantity */}
              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        placeholder="Digite a quantidade"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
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
                  name="operatorId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Operador</FormLabel>
                      <FormControl>
                        <Select
                          disabled={isLoading}
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione o operador" />
                          </SelectTrigger>
                          <SelectContent>
                            {users.map((user: any) => (
                              <SelectItem key={user.id} value={user.id}>
                                {user.name}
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
                            <SelectItem value="SCHEDULED">Agendado</SelectItem>
                            <SelectItem value="IN_PROGRESS">Em Andamento</SelectItem>
                            <SelectItem value="COMPLETED">Concluído</SelectItem>
                            <SelectItem value="CANCELLED">Cancelado</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              
              {/* Start Date */}
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Início</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* End Date */}
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Término</FormLabel>
                    <FormControl>
                      <Input
                        type="date"
                        {...field}
                        value={field.value || ""}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Notes */}
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem className="col-span-1 md:col-span-2">
                    <FormLabel>Observações</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Digite observações sobre a produção"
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
              {isEdit ? "Atualizar" : "Cadastrar"} Registro
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}