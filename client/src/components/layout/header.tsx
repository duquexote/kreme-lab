import { useState } from "react";
import { Link } from "wouter";
import { Menu, Search, Bell, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/use-auth";
import { useNotifications } from "@/hooks/use-notifications";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

interface HeaderProps {
  onMobileMenuToggle: () => void;
  title?: string;
  onNewProject?: () => void;
}

export function Header({ onMobileMenuToggle, title = "Dashboard", onNewProject }: HeaderProps) {
  const { user } = useAuth();
  const { notifications, unreadCount, markAsRead } = useNotifications();
  const [searchQuery, setSearchQuery] = useState("");

  if (!user) return null;

  const canCreateProject = ['ADMIN', 'PROJECT_MANAGER', 'SELLER'].includes(user.role);

  const handleNotificationClick = (id: string) => {
    markAsRead(id);
  };

  return (
    <header className="bg-white shadow-sm z-10">
      <div className="flex justify-between items-center px-4 py-3">
        {/* Mobile menu button */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="md:hidden text-gray-500 hover:text-gray-700" 
          onClick={onMobileMenuToggle}
        >
          <Menu className="h-6 w-6" />
        </Button>
        
        {/* Title for mobile */}
        <div className="md:hidden font-semibold text-lg">{title}</div>
        
        {/* Search bar */}
        <div className="hidden md:block w-64 ml-4">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <Input 
              className="pl-10 pr-3 py-2" 
              placeholder="Buscar..." 
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        {/* Navigation actions */}
        <div className="flex items-center space-x-4">
          {/* Notifications */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative text-gray-500 hover:text-gray-700"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <Badge className="absolute top-0 right-0 h-4 w-4 p-0 flex items-center justify-center rounded-full bg-red-500 text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel>Notificações</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <ScrollArea className="h-80">
                {notifications.length === 0 ? (
                  <div className="py-2 px-4 text-center text-sm text-gray-500">
                    Nenhuma notificação
                  </div>
                ) : (
                  notifications.slice(0, 10).map((notification) => (
                    <DropdownMenuItem 
                      key={notification.id}
                      className={`cursor-pointer p-3 ${!notification.read ? 'bg-primary-50' : ''}`}
                      onClick={() => handleNotificationClick(notification.id)}
                    >
                      <div className="flex gap-3">
                        <div className={`flex-shrink-0 h-9 w-9 rounded-full flex items-center justify-center text-white 
                          ${notification.type === 'INFO' ? 'bg-blue-500' : 
                            notification.type === 'SUCCESS' ? 'bg-green-500' : 
                            notification.type === 'WARNING' ? 'bg-yellow-500' : 'bg-red-500'}`}>
                          <Bell className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-sm">{notification.title}</div>
                          <p className="text-xs text-gray-500 mt-1">{notification.message}</p>
                          <p className="text-xs text-gray-400 mt-1">
                            {formatDistanceToNow(new Date(notification.createdAt), { 
                              addSuffix: true, 
                              locale: ptBR 
                            })}
                          </p>
                        </div>
                      </div>
                    </DropdownMenuItem>
                  ))
                )}
              </ScrollArea>
              <DropdownMenuSeparator />
              <Link href="/notifications">
                <a className="block w-full py-2 px-4 text-sm text-center text-primary-600 hover:text-primary-700">
                  Ver todas
                </a>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>
          
          {/* Create new project button */}
          {canCreateProject && onNewProject && (
            <Button 
              className="bg-primary-600 text-white hover:bg-primary-700"
              onClick={onNewProject}
            >
              <span className="hidden md:inline mr-1">Novo Projeto</span>
              <span className="md:hidden">Novo</span>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}

export default Header;
