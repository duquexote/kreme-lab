import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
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
// Importação do componente de upload de imagem
import { ImageUpload } from "@/components/ui/image-upload";
import { Switch } from "@/components/ui/switch";
import { Loader2 } from "lucide-react";

const packagingFormSchema = z.object({
  name: z.string().min(3, { message: "O nome deve ter pelo menos 3 caracteres" }),
  description: z.string().nullable().optional(),
  material: z.string().min(2, { message: "Material é obrigatório" }),
  capacity: z.number().min(0.1, { message: "Capacidade deve ser maior que 0" }),
  capacityUnit: z.enum(["ML", "L", "G", "KG"], {
    required_error: "Selecione uma unidade",
  }),
  price: z.number().min(0, { message: "Preço não pode ser negativo" }),
  supplier: z.string().nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  height: z.number().nullable().optional(),
  width: z.number().nullable().optional(),
  depth: z.number().nullable().optional(),
  labelWidth: z.number().nullable().optional(),
  labelHeight: z.number().nullable().optional(),
  stock: z.number().min(0, { message: "Estoque não pode ser negativo" }),
  active: z.boolean().default(true),
});

// Usando o componente ImageUpload da UI

type PackagingFormData = z.infer<typeof packagingFormSchema>;

interface PackagingFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  defaultValues?: PackagingFormData;
  packagingId?: string;
  isEdit?: boolean;
}

export function PackagingForm({
  onSuccess,
  onCancel,
  defaultValues,
  packagingId,
  isEdit = false,
}: PackagingFormProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(defaultValues?.imageUrl || null);

  // Definir valores padrão para o formulário
  const form = useForm<PackagingFormData>({
    resolver: zodResolver(packagingFormSchema),
    defaultValues: {
      name: defaultValues?.name || "",
      description: defaultValues?.description || null,
      material: defaultValues?.material || "",
      capacity: defaultValues?.capacity || 0,
      capacityUnit: defaultValues?.capacityUnit || "ML",
      price: defaultValues?.price || 0,
      supplier: defaultValues?.supplier || null,
      imageUrl: defaultValues?.imageUrl || null,
      height: defaultValues?.height || null,
      width: defaultValues?.width || null,
      depth: defaultValues?.depth || null,
      labelWidth: defaultValues?.labelWidth || null,
      labelHeight: defaultValues?.labelHeight || null,
      stock: defaultValues?.stock || 0,
      active: defaultValues?.active !== undefined ? defaultValues.active : true,
    },
  });

  // Mutation para criar/editar embalagem
  const mutation = useMutation({
    mutationFn: async (data: PackagingFormData) => {
      if (isEdit && packagingId) {
        const res = await apiRequest("PUT", `/api/packagings/${packagingId}`, data);
        return res.json();
      } else {
        const res = await apiRequest("POST", "/api/packagings", data);
        return res.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/packagings"] });
      onSuccess();
    },
  });

  function handleSubmit(data: PackagingFormData) {
    // Update image URL from state
    data.imageUrl = imageUrl;
    
    // Send to API
    mutation.mutate(data);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nome</FormLabel>
                  <FormControl>
                    <Input {...field} />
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
                      {...field} 
                      value={field.value || ''} 
                      onChange={(e) => field.onChange(e.target.value || null)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="material"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Material</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="supplier"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fornecedor</FormLabel>
                    <FormControl>
                      <Input 
                        {...field} 
                        value={field.value || ''} 
                        onChange={(e) => field.onChange(e.target.value || null)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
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
                name="capacityUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unidade</FormLabel>
                    <Select 
                      onValueChange={field.onChange} 
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Selecione a unidade" />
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
            </div>

            <div className="grid grid-cols-2 gap-4">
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
                        onChange={(e) => field.onChange(parseFloat(e.target.value))}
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
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value))}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="active"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between space-y-0 rounded-md border p-4">
                  <div>
                    <FormLabel>Status</FormLabel>
                    <FormDescription>
                      Embalagem ativa aparecerá para seleção em produtos
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>

          <div className="space-y-6">
            <FormItem>
              <FormLabel>Imagem</FormLabel>
              <ImageUpload
                value={imageUrl}
                onChange={setImageUrl}
              />
              <FormDescription>
                Imagem da embalagem (máximo 2MB)
              </FormDescription>
            </FormItem>

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="width"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Largura (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        step="0.1"
                        {...field}
                        value={field.value === null ? '' : field.value}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="height"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Altura (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        step="0.1"
                        {...field}
                        value={field.value === null ? '' : field.value}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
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
                    <FormLabel>Profundidade (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        step="0.1"
                        {...field}
                        value={field.value === null ? '' : field.value}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="labelWidth"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Largura do Rótulo (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        step="0.1"
                        {...field}
                        value={field.value === null ? '' : field.value}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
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
                    <FormLabel>Altura do Rótulo (cm)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number"
                        step="0.1"
                        {...field}
                        value={field.value === null ? '' : field.value}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : null)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-2">
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancelar
          </Button>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {isEdit ? "Salvando..." : "Criando..."}
              </>
            ) : (
              <>{isEdit ? "Salvar alterações" : "Criar embalagem"}</>
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}