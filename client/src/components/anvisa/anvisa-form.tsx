import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { insertAnvisaNotificationSchema } from "@shared/schema";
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
import { format } from "date-fns";
import { Separator } from "@/components/ui/separator";

// Enhance the schema with better validations
const formSchema = insertAnvisaNotificationSchema.extend({
  processNumber: z.string().optional(),
  paymentSlipUrl: z.string().url("Digite uma URL válida").optional().or(z.string().length(0)),
  paymentSlipCode: z.string().optional(),
  paymentDueDate: z.string().optional(),
  paymentDate: z.string().optional(),
  notificationDate: z.string().optional(),
});

// Extract type from schema
type FormData = z.infer<typeof formSchema>;

interface AnvisaFormProps {
  anvisaId?: string;
  projectId?: string;
  isEdit?: boolean;
  defaultValues?: Partial<FormData>;
  onSuccess?: () => void;
  onCancel?: () => void;
  readOnly?: boolean;
}

export default function AnvisaForm({
  anvisaId,
  projectId,
  isEdit = false,
  defaultValues = {
    projectId: "",
    notifierId: "",
    status: "PENDING",
  },
  onSuccess,
  onCancel,
  readOnly = false,
}: AnvisaFormProps) {
  const { toast } = useToast();
  
  // Setup form
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  
  // Get projects for selection
  const { data: projects = [] } = useQuery({
    queryKey: ['/api/projects'],
    enabled: !readOnly && !isEdit,
  });
  
  // Get ANVISA data if in edit/read mode
  const { data: anvisaData, isLoading: isLoadingAnvisa } = useQuery({
    queryKey: ['/api/anvisa', anvisaId],
    enabled: !!anvisaId,
  });
  
  // Set form values when anvisa data is loaded
  useEffect(() => {
    if (anvisaData) {
      // Convert dates to string format for the form
      const formattedData = {
        ...anvisaData,
        paymentDueDate: anvisaData.paymentDueDate ? 
          format(new Date(anvisaData.paymentDueDate), 'yyyy-MM-dd') : undefined,
        paymentDate: anvisaData.paymentDate ? 
          format(new Date(anvisaData.paymentDate), 'yyyy-MM-dd') : undefined,
        notificationDate: anvisaData.notificationDate ? 
          format(new Date(anvisaData.notificationDate), 'yyyy-MM-dd') : undefined,
      };
      
      form.reset(formattedData);
    } else if (projectId) {
      form.setValue('projectId', projectId);
    }
  }, [anvisaData, form, projectId]);
  
  // Create ANVISA notification mutation
  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await apiRequest('POST', '/api/anvisa', data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Notificação ANVISA criada com sucesso",
        description: "A notificação foi adicionada ao sistema",
        variant: "success",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/anvisa'] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar notificação ANVISA",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Update ANVISA notification mutation
  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await apiRequest('PATCH', `/api/anvisa/${anvisaId}`, data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Notificação ANVISA atualizada com sucesso",
        description: "As informações da notificação foram atualizadas",
        variant: "success",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/anvisa'] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar notificação ANVISA",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Form submission handler
  const onSubmit = (data: FormData) => {
    if (isEdit && anvisaId) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };
  
  // Loading state
  const isLoading = isLoadingAnvisa || createMutation.isPending || updateMutation.isPending;
  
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
              {readOnly && anvisaData && (
                <>
                  <div className="col-span-1 md:col-span-2">
                    <h3 className="text-lg font-medium">Informações Gerais</h3>
                    <Separator className="my-3" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Projeto</p>
                    <p className="text-base">{anvisaData.project?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Status</p>
                    <StatusBadge status={anvisaData.status as any} className="mt-1" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Notificador</p>
                    <p className="text-base">{anvisaData.notifier?.name || "-"}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Data de Criação</p>
                    <p className="text-base">{formatDate(anvisaData.createdAt)}</p>
                  </div>
                </>
              )}
              
              {!readOnly && (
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
                          onValueChange={field.onChange}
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
              )}
              
              {/* Process Number */}
              <FormField
                control={form.control}
                name="processNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número do Processo</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o número do processo"
                        {...field}
                        value={field.value || ""}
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
                            <SelectItem value="PENDING">Pendente</SelectItem>
                            <SelectItem value="SUBMITTED">Submetido</SelectItem>
                            <SelectItem value="PAYMENT_PENDING">Pagamento Pendente</SelectItem>
                            <SelectItem value="PAYMENT_CONFIRMED">Pagamento Confirmado</SelectItem>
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
              
              {/* Notification Date */}
              <FormField
                control={form.control}
                name="notificationDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data da Notificação</FormLabel>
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
              
              <div className="col-span-1 md:col-span-2">
                <h3 className="text-lg font-medium mt-4">Informações de Pagamento</h3>
                <Separator className="my-3" />
              </div>
              
              {/* Payment Slip Code */}
              <FormField
                control={form.control}
                name="paymentSlipCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Código do Boleto</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o código do boleto"
                        {...field}
                        value={field.value || ""}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Payment Due Date */}
              <FormField
                control={form.control}
                name="paymentDueDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Vencimento</FormLabel>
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
              
              {/* Payment Date */}
              <FormField
                control={form.control}
                name="paymentDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Data de Pagamento</FormLabel>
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
              
              {/* Payment Slip URL */}
              <FormField
                control={form.control}
                name="paymentSlipUrl"
                render={({ field }) => (
                  <FormItem className="col-span-1 md:col-span-2">
                    <FormLabel>URL do Boleto</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite a URL do boleto"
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
              {isEdit ? "Atualizar" : "Cadastrar"} Notificação
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}