import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Loader2 } from "lucide-react";

// Define the Comment interface
interface Comment {
  id: string;
  content: string;
  userId: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

// Define the form schema
const commentSchema = z.object({
  content: z.string().min(3, "O comentário deve ter pelo menos 3 caracteres"),
});

type CommentFormValues = z.infer<typeof commentSchema>;

interface CommentSectionProps {
  projectId?: string;
  formulaId?: string;
  designId?: string;
  anvisaId?: string;
  title?: string;
}

export function CommentSection({ 
  projectId, 
  formulaId, 
  designId, 
  anvisaId, 
  title = "Comentários" 
}: CommentSectionProps) {
  const { user } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Determine the endpoint based on the provided ID
  const getCommentsEndpoint = () => {
    if (projectId) return `/api/projects/${projectId}/comments`;
    if (formulaId) return `/api/formulas/${formulaId}/comments`;
    if (designId) return `/api/designs/${designId}/comments`;
    if (anvisaId) return `/api/anvisa/${anvisaId}/comments`;
    return "";
  };
  
  // Fetch comments
  const {
    data: comments = [],
    isLoading,
    isError,
  } = useQuery<Comment[]>({
    queryKey: [getCommentsEndpoint()],
    enabled: !!getCommentsEndpoint(),
  });
  
  // Form definition
  const form = useForm<CommentFormValues>({
    resolver: zodResolver(commentSchema),
    defaultValues: {
      content: "",
    },
  });
  
  // Create comment mutation
  const createCommentMutation = useMutation({
    mutationFn: async (data: CommentFormValues & { 
      projectId?: string; 
      formulaId?: string;
      designId?: string;
      anvisaId?: string;
    }) => {
      const response = await apiRequest("POST", "/api/comments", data);
      return response.json();
    },
    onSuccess: () => {
      // Invalidate comments query to refresh the list
      queryClient.invalidateQueries({ queryKey: [getCommentsEndpoint()] });
      // Reset form
      form.reset();
      setIsSubmitting(false);
    },
    onError: () => {
      setIsSubmitting(false);
    },
  });
  
  // Get initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };
  
  // Submit handler
  const onSubmit = (data: CommentFormValues) => {
    setIsSubmitting(true);
    
    const commentData = {
      content: data.content,
      projectId,
      formulaId,
      designId,
      anvisaId,
    };
    
    createCommentMutation.mutate(commentData);
  };
  
  if (!user) return null;
  
  return (
    <div className="mt-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">{title}</h3>
      
      {/* Comment form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="mb-6">
          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Textarea
                    placeholder="Adicione um comentário..."
                    className="resize-none"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="mt-2 flex justify-end">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Enviando
                </>
              ) : (
                'Comentar'
              )}
            </Button>
          </div>
        </form>
      </Form>
      
      {/* Comments list */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : isError ? (
          <div className="text-center py-4 text-red-500">
            Erro ao carregar comentários
          </div>
        ) : comments.length === 0 ? (
          <div className="text-center py-4 text-gray-500">
            Nenhum comentário ainda
          </div>
        ) : (
          comments.map((comment) => (
            <Card key={comment.id} className="overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback>
                      {getInitials(comment.user?.name || 'Usuário')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-gray-900">
                        {comment.user?.name || 'Usuário'}
                      </div>
                      <div className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(comment.createdAt), {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </div>
                    </div>
                    <p className="mt-1 text-sm text-gray-700 whitespace-pre-wrap">
                      {comment.content}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export default CommentSection;
