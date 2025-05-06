import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { 
  FolderKanban, 
  Clock, 
  CheckCheck, 
  AlertTriangle,
  BarChart,
  Users,
  FileText,
  Package
} from "lucide-react";

export type StatCardType = 
  | "projects"
  | "inProgress"
  | "completed"
  | "pending"
  | "clients"
  | "formulas"
  | "designs"
  | "products";

interface StatsCardProps {
  type: StatCardType;
  value: number;
  label: string;
  href?: string;
  linkText?: string;
  className?: string;
}

export function StatsCard({ 
  type, 
  value, 
  label, 
  href, 
  linkText = "Ver todos", 
  className 
}: StatsCardProps) {
  const getIconForType = (type: StatCardType) => {
    switch(type) {
      case "projects":
        return <FolderKanban className="h-6 w-6 text-primary-600" />;
      case "inProgress":
        return <Clock className="h-6 w-6 text-yellow-600" />;
      case "completed":
        return <CheckCheck className="h-6 w-6 text-green-600" />;
      case "pending":
        return <AlertTriangle className="h-6 w-6 text-red-600" />;
      case "clients":
        return <Users className="h-6 w-6 text-blue-600" />;
      case "formulas":
        return <FileText className="h-6 w-6 text-purple-600" />;
      case "designs":
        return <BarChart className="h-6 w-6 text-indigo-600" />;
      case "products":
        return <Package className="h-6 w-6 text-orange-600" />;
    }
  };
  
  const getBackgroundForType = (type: StatCardType) => {
    switch(type) {
      case "projects":
        return "bg-primary-100";
      case "inProgress":
        return "bg-yellow-100";
      case "completed":
        return "bg-green-100";
      case "pending":
        return "bg-red-100";
      case "clients":
        return "bg-blue-100";
      case "formulas":
        return "bg-purple-100";
      case "designs":
        return "bg-indigo-100";
      case "products":
        return "bg-orange-100";
    }
  };
  
  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardContent className="p-0">
        <div className="p-5">
          <div className="flex items-center">
            <div className={cn("flex-shrink-0 rounded-md p-3", getBackgroundForType(type))}>
              {getIconForType(type)}
            </div>
            <div className="ml-5 w-0 flex-1">
              <dl>
                <dt className="text-sm font-medium text-gray-500 truncate">{label}</dt>
                <dd className="flex items-baseline">
                  <div className="text-2xl font-semibold text-gray-900">{value}</div>
                </dd>
              </dl>
            </div>
          </div>
        </div>
        {href && (
          <div className="bg-gray-50 px-5 py-3">
            <div className="text-sm">
              <a 
                href={href} 
                className="font-medium text-primary-600 hover:text-primary-700"
              >
                {linkText}
              </a>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default StatsCard;
