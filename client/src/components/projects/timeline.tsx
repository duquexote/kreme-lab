import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import StatusBadge from "@/components/shared/status-badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Activity {
  id: string;
  action: string;
  description: string;
  entityType: string;
  entityId: string;
  user: {
    id: string;
    name: string;
    role: string;
  };
  createdAt: string;
}

interface TimelineProps {
  projectId: string;
}

export function Timeline({ projectId }: TimelineProps) {
  const [filter, setFilter] = useState<string | null>(null);
  
  // Fetch project activities
  const { data: activities = [], isLoading, isError } = useQuery<Activity[]>({
    queryKey: [`/api/projects/${projectId}/activities`],
    enabled: !!projectId,
  });
  
  // Filter activities if filter is active
  const filteredActivities = filter 
    ? activities.filter(activity => activity.entityType === filter)
    : activities;
  
  // Get entity type for display
  const getEntityTypeDisplay = (type: string) => {
    const typeMap: Record<string, string> = {
      PROJECT: "Projeto",
      PRODUCT: "Produto",
      FORMULA: "Fórmula",
      DESIGN: "Design",
      ANVISA: "ANVISA",
      PRODUCTION: "Produção",
      LABELING: "Rotulagem",
      SHIPPING: "Expedição"
    };
    
    return typeMap[type] || type;
  };
  
  // Format date for display
  const formatTimestamp = (timestamp: string) => {
    return format(new Date(timestamp), "dd 'de' MMMM 'de' yyyy, HH:mm", { locale: ptBR });
  };
  
  // Get icon class for entity type
  const getEntityTypeClass = (type: string) => {
    const classMap: Record<string, string> = {
      PROJECT: "bg-primary-100 text-primary-700",
      PRODUCT: "bg-blue-100 text-blue-700",
      FORMULA: "bg-yellow-100 text-yellow-700",
      DESIGN: "bg-indigo-100 text-indigo-700",
      ANVISA: "bg-red-100 text-red-700",
      PRODUCTION: "bg-orange-100 text-orange-700",
      LABELING: "bg-purple-100 text-purple-700",
      SHIPPING: "bg-green-100 text-green-700"
    };
    
    return classMap[type] || "bg-gray-100 text-gray-700";
  };
  
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Timeline do Projeto</CardTitle>
        <div className="flex items-center space-x-2">
          <select
            className="px-2 py-1 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
            value={filter || ""}
            onChange={(e) => setFilter(e.target.value || null)}
          >
            <option value="">Todas as atividades</option>
            <option value="PROJECT">Projeto</option>
            <option value="PRODUCT">Produto</option>
            <option value="FORMULA">Fórmula</option>
            <option value="DESIGN">Design</option>
            <option value="ANVISA">ANVISA</option>
            <option value="PRODUCTION">Produção</option>
            <option value="LABELING">Rotulagem</option>
            <option value="SHIPPING">Expedição</option>
          </select>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : isError ? (
          <div className="text-center py-8 text-red-500">
            Erro ao carregar atividades
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Nenhuma atividade encontrada
          </div>
        ) : (
          <div className="relative">
            {/* Timeline connector line */}
            <div className="absolute top-0 bottom-0 left-6 w-0.5 bg-gray-200"></div>
            
            <div className="space-y-6">
              {filteredActivities.map((activity) => (
                <div key={activity.id} className="relative pl-14">
                  {/* Timeline dot */}
                  <div className={`absolute left-4 top-1 -ml-1.5 h-5 w-5 rounded-full border-2 border-white flex items-center justify-center ${getEntityTypeClass(activity.entityType)}`}>
                  </div>
                  
                  {/* Activity content */}
                  <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-medium text-gray-900">
                        {activity.action}
                      </div>
                      <StatusBadge 
                        status={activity.entityType as any} 
                        className={getEntityTypeClass(activity.entityType)}
                      >
                        {getEntityTypeDisplay(activity.entityType)}
                      </StatusBadge>
                    </div>
                    <p className="mt-1 text-sm text-gray-600">
                      {activity.description}
                    </p>
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                      <span>Por {activity.user.name}</span>
                      <span>{formatTimestamp(activity.createdAt)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default Timeline;
