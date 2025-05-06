import { useNotifications } from "@/hooks/use-notifications";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  FlaskRound, 
  Palette, 
  Building2, 
  Truck, 
  Bell,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "wouter";

export function NotificationList() {
  const { notifications, markAsRead } = useNotifications();
  
  const getIconForType = (type: string, message: string) => {
    if (message.toLowerCase().includes("amostra")) {
      return <FlaskRound className="text-primary-700" />;
    }
    if (message.toLowerCase().includes("rótulo") || message.toLowerCase().includes("design")) {
      return <Palette className="text-blue-700" />;
    }
    if (message.toLowerCase().includes("anvisa") || message.toLowerCase().includes("boleto")) {
      return <Building2 className="text-red-700" />;
    }
    if (message.toLowerCase().includes("pronto") || message.toLowerCase().includes("entrega") || message.toLowerCase().includes("retirada")) {
      return <Truck className="text-green-700" />;
    }
    
    return <Bell className="text-gray-700" />;
  };
  
  const getBackgroundForType = (type: string, message: string) => {
    if (message.toLowerCase().includes("amostra")) {
      return "bg-primary-200";
    }
    if (message.toLowerCase().includes("rótulo") || message.toLowerCase().includes("design")) {
      return "bg-blue-200";
    }
    if (message.toLowerCase().includes("anvisa") || message.toLowerCase().includes("boleto")) {
      return "bg-red-200";
    }
    if (message.toLowerCase().includes("pronto") || message.toLowerCase().includes("entrega") || message.toLowerCase().includes("retirada")) {
      return "bg-green-200";
    }
    
    return "bg-gray-200";
  };
  
  return (
    <Card>
      <CardHeader className="border-b border-gray-200 flex flex-row items-center justify-between p-4">
        <CardTitle className="text-lg font-medium text-gray-900">Notificações</CardTitle>
        <Button
          variant="link"
          className="text-sm text-primary-600 hover:text-primary-800 p-0"
          asChild
        >
          <Link href="/notifications">Ver todas</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-4">
        <div className="flow-root">
          <ul className="-my-4 divide-y divide-gray-200">
            {notifications.length === 0 ? (
              <li className="py-4 px-1">
                <div className="text-center text-gray-500">
                  Nenhuma notificação
                </div>
              </li>
            ) : (
              notifications.slice(0, 4).map((notification) => (
                <li 
                  key={notification.id} 
                  className={`py-4 px-1 ${!notification.read ? 'bg-primary-50' : ''}`}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start">
                    <div className="flex-shrink-0 pt-0.5">
                      <div className={`h-8 w-8 rounded-full ${getBackgroundForType(notification.type, notification.message)} flex items-center justify-center`}>
                        {getIconForType(notification.type, notification.message)}
                      </div>
                    </div>
                    <div className="ml-3 w-0 flex-1">
                      <div className="text-sm font-medium text-gray-900">{notification.title}</div>
                      <p className="mt-1 text-sm text-gray-500">
                        {notification.message}
                      </p>
                      <div className="mt-2 flex">
                        {notification.projectId && (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="text-xs"
                            asChild
                          >
                            <Link href={`/projects/${notification.projectId}`}>
                              Ver detalhes
                            </Link>
                          </Button>
                        )}
                      </div>
                    </div>
                    <div className="ml-4 flex-shrink-0 self-start flex">
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(notification.createdAt), {
                          addSuffix: true,
                          locale: ptBR
                        })}
                      </span>
                    </div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}

export default NotificationList;
