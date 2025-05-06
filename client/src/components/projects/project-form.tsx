import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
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

// Project schema
const projectSchema = z.object({
  name: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  description: z.string().optional(),
  clientId: z.string().uuid("Selecione um cliente válido"),
  priority: z.enum(["LOW", "MEDIUM", "HIGH", "URGENT"], {
    required_error: "Selecione uma prioridade",
  }),
  managerId: z.string().uuid("Selecione um gerente").optional(),
  expectedEndDate: z.string().optional().nullable(),
});

export type ProjectFormValues = z.infer<typeof projectSchema>;

interface Client {
  id: string;
  name: string;
}

interface User {
  id: string;
  name: string;
  role: string;
}

interface ProjectFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
  defaultValues?: Partial<ProjectFormValues>;
  projectId?: string;
  isEdit?: boolean;
}

export function ProjectForm({ 
  onSuccess, 
  onCancel, 
  defaultValues,
  projectId,
  isEdit = false
}: ProjectFormProps) {
  const { toast } = useToast();
  const { user } = useAuth();
  const [, navigate] = useLocation();
  
  // Get clients for select
  const { data: clients = [], isLoading: isLoadingClients } = useQuery<Client[]>({
    queryKey: ['/api/clients'],
  });
  
  // Get project managers for select
  const { data: users = [], isLoading: isLoadingUsers } = useQuery<User[]>({
    queryKey: ['/api/users'],
  });
  
  // Filter users to only show project managers
  const projectManagers = users.filter(u => u.role === "PROJECT_MANAGER");
  
  // Initialize form
  const form = useForm<ProjectFormValues>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: "",
      description: "",
      priority: "MEDIUM",
      ...defaultValues,
    },
  });
  
  // Create project mutation
  const createProjectMutation = useMutation({
    mutationFn: async (data: ProjectFormValues) => {
      const response = await apiRequest(
        isEdit ? "PUT" : "POST", 
        isEdit ? `/api/projects/${projectId}` : "/api/projects", 
        data
      );
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: isEdit ? "Projeto atualizado" : "Projeto criado",
        description: isEdit 
          ? "O projeto foi atualizado com sucesso" 
          : "O projeto foi criado com sucesso",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/projects'] });
      
      if (onSuccess) {
        onSuccess();
      } else {
        navigate("/projects");
      }
    },
    onError: (error: any) => {
      toast({
        title: isEdit ? "Erro ao atualizar projeto" : "Erro ao criar projeto",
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
  const onSubmit = (data: ProjectFormValues) => {
    // Format the date to ISO string if it exists and is not empty
    const formattedData = {
      ...data,
      // Handle expectedEndDate properly - can be null, undefined, or a valid date string
      expectedEndDate: data.expectedEndDate && data.expectedEndDate.trim() !== "" 
        ? data.expectedEndDate // Let the server handle the date format
        : null,
      // If user is a seller and not editing, add sellerId
      sellerId: user?.id,
    };
    
    createProjectMutation.mutate(formattedData);
  };
  
  const isLoading = isLoadingClients || isLoadingUsers || createProjectMutation.isPending;
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEdit ? "Editar Projeto" : "Novo Projeto"}</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome do Projeto</FormLabel>
                  <FormControl>
                    <Input placeholder="Nome do projeto" {...field} />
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
                      placeholder="Descreva o projeto brevemente" 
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
              name="clientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cliente</FormLabel>
                  <Select
                    disabled={isLoadingClients}
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione um cliente" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {clients.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prioridade</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecione a prioridade" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="LOW">Baixa</SelectItem>
                      <SelectItem value="MEDIUM">Média</SelectItem>
                      <SelectItem value="HIGH">Alta</SelectItem>
                      <SelectItem value="URGENT">Urgente</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {/* Only show manager field for admin and project manager roles */}
            {(user?.role === "ADMIN" || user?.role === "PROJECT_MANAGER") && (
              <FormField
                control={form.control}
                name="managerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gerente do Projeto</FormLabel>
                    <Select
                      disabled={isLoadingUsers}
                      onValueChange={field.onChange}
                      value={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione um gerente" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {projectManagers.map((manager) => (
                          <SelectItem key={manager.id} value={manager.id}>
                            {manager.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>
                      Opcional. Se não selecionado, o projeto ficará sem gerente designado.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            
            <FormField
              control={form.control}
              name="expectedEndDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Data Prevista de Conclusão</FormLabel>
                  <FormControl>
                    <Input
                      type="date"
                      {...field}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormDescription>
                    Opcional. Data estimada para a conclusão do projeto.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            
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
                  isEdit ? "Atualizar Projeto" : "Criar Projeto"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}

export default ProjectForm;
