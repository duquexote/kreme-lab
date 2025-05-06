import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { insertDesignSchema } from "@shared/schema";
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
import { Loader2, Upload, Download, FileImage } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import StatusBadge from "@/components/shared/status-badge";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";

// Enhance schema with better validations
const formSchema = insertDesignSchema.extend({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  description: z.string().optional(),
  mockupUrl: z.string().url("Digite uma URL válida").optional().or(z.string().length(0)),
  labelFileUrl: z.string().url("Digite uma URL válida").optional().or(z.string().length(0)),
});

// Extract type from schema
type FormData = z.infer<typeof formSchema>;

interface DesignUploaderProps {
  designId?: string;
  productId?: string;
  isEdit?: boolean;
  defaultValues?: Partial<FormData>;
  onSuccess?: () => void;
  onCancel?: () => void;
  readOnly?: boolean;
}

export default function DesignUploader({
  designId,
  productId,
  isEdit = false,
  defaultValues = {
    productId: "",
    designerId: "",
    status: "DRAFT",
    version: 1,
  },
  onSuccess,
  onCancel,
  readOnly = false,
}: DesignUploaderProps) {
  const { toast } = useToast();
  const [mockupPreview, setMockupPreview] = useState<string | null>(null);
  const [labelPreview, setLabelPreview] = useState<string | null>(null);
  
  // Setup form
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  
  // Get products for selection
  const { data: products = [] } = useQuery({
    queryKey: ['/api/products'],
    enabled: !readOnly && !isEdit && !productId,
  });
  
  // Get design data if in edit/view mode
  const { data: designData, isLoading: isLoadingDesign } = useQuery({
    queryKey: ['/api/designs', designId],
    enabled: !!designId,
  });
  
  // Set form values when design data is loaded
  useEffect(() => {
    if (designData) {
      form.reset(designData);
      setMockupPreview(designData.mockupUrl);
      setLabelPreview(designData.labelFileUrl);
    } else if (productId) {
      form.setValue('productId', productId);
    }
  }, [designData, form, productId]);
  
  // Create design mutation
  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await apiRequest('POST', '/api/designs', data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Design criado com sucesso",
        description: "O design foi adicionado ao sistema",
        variant: "success",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/designs'] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar design",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Update design mutation
  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await apiRequest('PATCH', `/api/designs/${designId}`, data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Design atualizado com sucesso",
        description: "As informações do design foram atualizadas",
        variant: "success",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/designs'] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar design",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Form submission handler
  const onSubmit = (data: FormData) => {
    if (isEdit && designId) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };
  
  // Loading state
  const isLoading = isLoadingDesign || createMutation.isPending || updateMutation.isPending;
  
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
              {readOnly && designData && (
                <>
                  <div className="col-span-1 md:col-span-2">
                    <h3 className="text-lg font-medium">Informações Gerais</h3>
                    <Separator className="my-3" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Produto</p>
                    <p className="text-base">{designData.product?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Projeto</p>
                    <p className="text-base">{designData.product?.project?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <StatusBadge status={designData.status as any} className="mt-1" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Versão</p>
                    <p className="text-base">{designData.version}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Designer</p>
                    <p className="text-base">{designData.designer?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Data de Aprovação</p>
                    <p className="text-base">{formatDate(designData.approvalDate)}</p>
                  </div>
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
                    <FormLabel>Nome do Design</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o nome do design"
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
                            <SelectItem value="UNDER_REVIEW">Em Revisão</SelectItem>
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
                        placeholder="Digite a descrição do design"
                        {...field}
                        value={field.value || ""}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="col-span-1 md:col-span-2">
                <h3 className="text-lg font-medium mt-4">Arquivos</h3>
                <Separator className="my-3" />
              </div>
              
              {/* Mockup URL */}
              <FormField
                control={form.control}
                name="mockupUrl"
                render={({ field }) => (
                  <FormItem className="col-span-1 md:col-span-2">
                    <FormLabel>URL do Mockup</FormLabel>
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <FormControl>
                          <Input
                            placeholder="Digite a URL da imagem do mockup"
                            {...field}
                            value={field.value || ""}
                            disabled={readOnly || isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </div>
                      {mockupPreview && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-2"
                          asChild
                        >
                          <a href={mockupPreview} target="_blank" rel="noopener noreferrer">
                            <FileImage className="h-4 w-4" />
                            Ver Mockup
                          </a>
                        </Button>
                      )}
                    </div>
                    {mockupPreview && (
                      <div className="mt-2 max-w-xs">
                        <img 
                          src={mockupPreview} 
                          alt="Mockup Preview" 
                          className="max-h-40 object-contain border rounded"
                        />
                      </div>
                    )}
                  </FormItem>
                )}
              />
              
              {/* Label File URL */}
              <FormField
                control={form.control}
                name="labelFileUrl"
                render={({ field }) => (
                  <FormItem className="col-span-1 md:col-span-2">
                    <FormLabel>URL do Arquivo do Rótulo</FormLabel>
                    <div className="flex items-start gap-4">
                      <div className="flex-1">
                        <FormControl>
                          <Input
                            placeholder="Digite a URL do arquivo do rótulo"
                            {...field}
                            value={field.value || ""}
                            disabled={readOnly || isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </div>
                      {labelPreview && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-2"
                          asChild
                        >
                          <a href={labelPreview} target="_blank" rel="noopener noreferrer">
                            <Download className="h-4 w-4" />
                            Baixar Rótulo
                          </a>
                        </Button>
                      )}
                    </div>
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
              {isEdit ? "Atualizar" : "Cadastrar"} Design
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}