import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { insertClientSchema } from "@shared/schema";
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
import { Textarea } from "@/components/ui/textarea";
import { Loader2 } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Enhanced validation schema
const formSchema = insertClientSchema.extend({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  cnpj: z.string().regex(/^\d{14}$/, "CNPJ deve ter 14 dígitos numéricos"),
  email: z.string().email("Email inválido").or(z.string().length(0)).optional(),
  phone: z.string().optional(),
  contactName: z.string().optional(),
  address: z.string().optional(),
});

// Extract type from schema
type FormData = z.infer<typeof formSchema>;

interface ClientFormProps {
  clientId?: string;
  isEdit?: boolean;
  defaultValues?: Partial<FormData>;
  onSuccess?: () => void;
  onCancel?: () => void;
  readOnly?: boolean;
}

export default function ClientForm({
  clientId,
  isEdit = false,
  defaultValues = {
    name: "",
    cnpj: "",
    email: "",
    phone: "",
    contactName: "",
    address: "",
    active: true,
  },
  onSuccess,
  onCancel,
  readOnly = false,
}: ClientFormProps) {
  const { toast } = useToast();
  
  // Setup form
  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  
  // Get client data if in edit mode
  const { data: clientData, isLoading: isLoadingClient } = useQuery({
    queryKey: ['/api/clients', clientId],
    enabled: isEdit && !!clientId, // Only fetch if in edit mode
  });
  
  // Set form values when client data is loaded
  useEffect(() => {
    if (clientData && isEdit) {
      // Extract relevant fields
      const { name, cnpj, email, phone, contactName, address, active } = clientData;
      form.reset({ name, cnpj, email, phone, contactName, address, active });
    }
  }, [clientData, form, isEdit]);
  
  // Create client mutation
  const createMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await apiRequest('POST', '/api/clients', data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente criado com sucesso",
        description: "O cliente foi adicionado ao sistema",
        variant: "success",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/clients'] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar cliente",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Update client mutation
  const updateMutation = useMutation({
    mutationFn: async (data: FormData) => {
      const res = await apiRequest('PATCH', `/api/clients/${clientId}`, data);
      return await res.json();
    },
    onSuccess: () => {
      toast({
        title: "Cliente atualizado com sucesso",
        description: "As informações do cliente foram atualizadas",
        variant: "success",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/clients'] });
      if (onSuccess) onSuccess();
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar cliente",
        description: error.message || "Tente novamente mais tarde",
        variant: "destructive",
      });
    },
  });
  
  // Form submission handler
  const onSubmit = (data: FormData) => {
    if (isEdit && clientId) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };
  
  // Loading state
  const isLoading = isLoadingClient || createMutation.isPending || updateMutation.isPending;
  
  // Mask CNPJ input
  const formatCNPJ = (value: string) => {
    return value.replace(/\D/g, "").slice(0, 14);
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Name */}
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome da Empresa</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o nome da empresa"
                        {...field}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* CNPJ */}
              <FormField
                control={form.control}
                name="cnpj"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CNPJ</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o CNPJ (apenas números)"
                        {...field}
                        onChange={(e) => field.onChange(formatCNPJ(e.target.value))}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o email da empresa"
                        type="email"
                        {...field}
                        value={field.value || ""}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Phone */}
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Telefone</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o telefone da empresa"
                        {...field}
                        value={field.value || ""}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Contact Name */}
              <FormField
                control={form.control}
                name="contactName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome do Contato</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Digite o nome da pessoa de contato"
                        {...field}
                        value={field.value || ""}
                        disabled={readOnly || isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Address */}
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem className="col-span-1 md:col-span-2">
                    <FormLabel>Endereço</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Digite o endereço completo"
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
              {isEdit ? "Atualizar" : "Cadastrar"} Cliente
            </Button>
          </div>
        )}
      </form>
    </Form>
  );
}