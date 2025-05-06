import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type StatusType = 
  | "SALES" 
  | "FORMULA_DEVELOPMENT" 
  | "DESIGN" 
  | "ANVISA_NOTIFICATION" 
  | "PRODUCTION" 
  | "LABELING" 
  | "SHIPPING" 
  | "COMPLETED" 
  | "CANCELLED"
  | "FORMULA_PENDING"
  | "FORMULA_IN_DEVELOPMENT"
  | "FORMULA_APPROVED"
  | "DESIGN_PENDING"
  | "DESIGN_IN_DEVELOPMENT"
  | "DESIGN_APPROVED"
  | "ANVISA_PENDING"
  | "ANVISA_SUBMITTED"
  | "ANVISA_APPROVED"
  | "PRODUCTION_PENDING"
  | "PRODUCTION_IN_PROGRESS"
  | "PRODUCTION_COMPLETED"
  | "LABELING_PENDING"
  | "LABELING_COMPLETED"
  | "SHIPPING_PENDING"
  | "SHIPPING_COMPLETED"
  | "DRAFT"
  | "SAMPLE_PRODUCED"
  | "SAMPLE_SENT"
  | "APPROVED"
  | "REJECTED"
  | "UNDER_REVIEW"
  | "PAYMENT_PENDING"
  | "PAYMENT_CONFIRMED"
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "PACKAGING"
  | "READY_FOR_PICKUP";

interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const getStatusConfig = (status: StatusType) => {
    // Project status
    if (status === "SALES") return { label: "Vendas", variant: "default", bg: "bg-blue-100 text-blue-800" };
    if (status === "FORMULA_DEVELOPMENT") return { label: "Desenvolvimento de Fórmula", variant: "default", bg: "bg-yellow-100 text-yellow-800" };
    if (status === "DESIGN") return { label: "Design", variant: "default", bg: "bg-indigo-100 text-indigo-800" };
    if (status === "ANVISA_NOTIFICATION") return { label: "Notificação ANVISA", variant: "default", bg: "bg-red-100 text-red-800" };
    if (status === "PRODUCTION") return { label: "Produção", variant: "default", bg: "bg-orange-100 text-orange-800" };
    if (status === "LABELING") return { label: "Rotulagem", variant: "default", bg: "bg-purple-100 text-purple-800" };
    if (status === "SHIPPING") return { label: "Expedição", variant: "default", bg: "bg-green-100 text-green-800" };
    if (status === "COMPLETED") return { label: "Concluído", variant: "default", bg: "bg-emerald-100 text-emerald-800" };
    if (status === "CANCELLED") return { label: "Cancelado", variant: "destructive", bg: "bg-gray-100 text-gray-800" };
    
    // Product status
    if (status === "FORMULA_PENDING") return { label: "Fórmula Pendente", variant: "default", bg: "bg-amber-100 text-amber-800" };
    if (status === "FORMULA_IN_DEVELOPMENT") return { label: "Fórmula em Desenvolvimento", variant: "default", bg: "bg-yellow-100 text-yellow-800" };
    if (status === "FORMULA_APPROVED") return { label: "Fórmula Aprovada", variant: "default", bg: "bg-green-100 text-green-800" };
    if (status === "DESIGN_PENDING") return { label: "Design Pendente", variant: "default", bg: "bg-indigo-100 text-indigo-800" };
    if (status === "DESIGN_IN_DEVELOPMENT") return { label: "Design em Desenvolvimento", variant: "default", bg: "bg-blue-100 text-blue-800" };
    if (status === "DESIGN_APPROVED") return { label: "Design Aprovado", variant: "default", bg: "bg-green-100 text-green-800" };
    if (status === "ANVISA_PENDING") return { label: "ANVISA Pendente", variant: "default", bg: "bg-red-100 text-red-800" };
    if (status === "ANVISA_SUBMITTED") return { label: "ANVISA Submetido", variant: "default", bg: "bg-orange-100 text-orange-800" };
    if (status === "ANVISA_APPROVED") return { label: "ANVISA Aprovado", variant: "default", bg: "bg-green-100 text-green-800" };
    if (status === "PRODUCTION_PENDING") return { label: "Produção Pendente", variant: "default", bg: "bg-amber-100 text-amber-800" };
    if (status === "PRODUCTION_IN_PROGRESS") return { label: "Em Produção", variant: "default", bg: "bg-blue-100 text-blue-800" };
    if (status === "PRODUCTION_COMPLETED") return { label: "Produção Concluída", variant: "default", bg: "bg-green-100 text-green-800" };
    if (status === "LABELING_PENDING") return { label: "Rotulagem Pendente", variant: "default", bg: "bg-purple-100 text-purple-800" };
    if (status === "LABELING_COMPLETED") return { label: "Rotulagem Concluída", variant: "default", bg: "bg-green-100 text-green-800" };
    if (status === "SHIPPING_PENDING") return { label: "Expedição Pendente", variant: "default", bg: "bg-amber-100 text-amber-800" };
    if (status === "SHIPPING_COMPLETED") return { label: "Expedição Concluída", variant: "default", bg: "bg-green-100 text-green-800" };
    
    // Formula status
    if (status === "DRAFT") return { label: "Rascunho", variant: "default", bg: "bg-gray-100 text-gray-800" };
    if (status === "SAMPLE_PRODUCED") return { label: "Amostra Produzida", variant: "default", bg: "bg-blue-100 text-blue-800" };
    if (status === "SAMPLE_SENT") return { label: "Amostra Enviada", variant: "default", bg: "bg-indigo-100 text-indigo-800" };
    if (status === "APPROVED") return { label: "Aprovado", variant: "default", bg: "bg-green-100 text-green-800" };
    if (status === "REJECTED") return { label: "Rejeitado", variant: "destructive", bg: "bg-red-100 text-red-800" };
    
    // Design status
    if (status === "UNDER_REVIEW") return { label: "Em Revisão", variant: "default", bg: "bg-amber-100 text-amber-800" };
    
    // ANVISA status
    if (status === "PAYMENT_PENDING") return { label: "Pagamento Pendente", variant: "default", bg: "bg-amber-100 text-amber-800" };
    if (status === "PAYMENT_CONFIRMED") return { label: "Pagamento Confirmado", variant: "default", bg: "bg-green-100 text-green-800" };
    
    // Production status
    if (status === "SCHEDULED") return { label: "Agendado", variant: "default", bg: "bg-blue-100 text-blue-800" };
    if (status === "IN_PROGRESS") return { label: "Em Andamento", variant: "default", bg: "bg-amber-100 text-amber-800" };
    
    // Shipping status
    if (status === "PACKAGING") return { label: "Embalando", variant: "default", bg: "bg-purple-100 text-purple-800" };
    if (status === "READY_FOR_PICKUP") return { label: "Pronto para Retirada", variant: "default", bg: "bg-green-100 text-green-800" };
    
    // Default
    return { label: status, variant: "outline", bg: "bg-gray-100 text-gray-800" };
  };
  
  const config = getStatusConfig(status);
  
  return (
    <Badge 
      variant="outline" 
      className={cn("font-medium py-0.5 px-1.5", config.bg, className)}
    >
      {config.label}
    </Badge>
  );
}

export default StatusBadge;
