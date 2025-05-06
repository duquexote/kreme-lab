import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import {
  LayoutDashboard,
  FolderKanban,
  Users,
  FlaskRound,
  Palette,
  Building2,
  Hammer,
  Tag,
  Truck,
  BarChart3,
  LogOut,
  Package,
  Settings,
  HelpCircle,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SidebarProps {
  className?: string;
  isMobile?: boolean;
  closeMobileMenu?: () => void;
  collapsed?: boolean;
}

export function Sidebar({ className, isMobile = false, closeMobileMenu, collapsed = false }: SidebarProps) {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();

  if (!user) {
    return null;
  }

  // Get user initials for the avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(part => part[0])
      .join('')
      .toUpperCase()
      .substring(0, 2);
  };

  // Get user role display name
  const getRoleDisplay = (role: string) => {
    const roleMap: Record<string, string> = {
      ADMIN: "Administrador",
      PROJECT_MANAGER: "Gerente de Projetos",
      SELLER: "Vendedor",
      LAB_TECHNICIAN: "Laboratorista",
      DESIGNER: "Designer",
      ANVISA_NOTIFIER: "Notificador ANVISA",
      PRODUCTION: "Produção",
      LABELING: "Rotulagem",
      SHIPPING: "Expedição"
    };
    return roleMap[role] || role;
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const handleLinkClick = () => {
    if (isMobile && closeMobileMenu) {
      closeMobileMenu();
    }
  };

  // Define navigation items
  const navItems = [
    { 
      path: "/", 
      label: "Dashboard", 
      icon: <LayoutDashboard className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "SELLER", "LAB_TECHNICIAN", "DESIGNER", "ANVISA_NOTIFIER", "PRODUCTION", "LABELING", "SHIPPING"]
    },
    { 
      path: "/projects", 
      label: "Projetos", 
      icon: <FolderKanban className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "SELLER", "LAB_TECHNICIAN", "DESIGNER", "ANVISA_NOTIFIER", "PRODUCTION", "LABELING", "SHIPPING"]
    },
    { 
      path: "/clients", 
      label: "Clientes", 
      icon: <Users className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "SELLER"]
    },
    { 
      path: "/packagings", 
      label: "Embalagens", 
      icon: <Package className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "SELLER", "LAB_TECHNICIAN", "DESIGNER"]
    },
    { 
      path: "/formulas", 
      label: "Fórmulas", 
      icon: <FlaskRound className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "LAB_TECHNICIAN"]
    },
    { 
      path: "/designs", 
      label: "Designs", 
      icon: <Palette className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "DESIGNER"]
    },
    { 
      path: "/anvisa", 
      label: "ANVISA", 
      icon: <Building2 className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "ANVISA_NOTIFIER"]
    },
    { 
      path: "/production", 
      label: "Produção", 
      icon: <Hammer className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "PRODUCTION"]
    },
    { 
      path: "/labeling", 
      label: "Rotulagem", 
      icon: <Tag className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "LABELING"]
    },
    { 
      path: "/shipping", 
      label: "Expedição", 
      icon: <Truck className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER", "SHIPPING"] 
    },
    { 
      path: "/reports", 
      label: "Relatórios", 
      icon: <BarChart3 className="sidebar-icon" />,
      roles: ["ADMIN", "PROJECT_MANAGER"]
    }
  ];

  // Filter navigation items based on user role
  const filteredNavItems = navItems.filter(item => item.roles.includes(user.role));

  return (
    <div className={cn("flex flex-col h-full bg-sidebar-background", className)}>
      {/* Logo */}
      <div className="flex items-center justify-center h-16 border-b border-sidebar-border">
        <h1 className="text-2xl font-bold text-sidebar-foreground">KREME</h1>
      </div>
      
      {/* Navigation */}
      <div className="flex-1 overflow-y-auto py-4">
        <nav className="px-2 space-y-1">
          {filteredNavItems.map((item) => (
            <div key={item.path} className="w-full">
              <Link 
                href={item.path}
                onClick={handleLinkClick}
              >
                <div className={cn(
                  "sidebar-link",
                  (location === item.path || 
                    (item.path !== "/" && location.startsWith(item.path)))
                    ? "active"
                    : "",
                  collapsed ? "justify-center px-0" : ""
                )}>
                  {item.icon}
                  {!collapsed && item.label}
                </div>
              </Link>
            </div>
          ))}
        </nav>
      </div>
      
      {/* User Menu */}
      <div className="border-t border-sidebar-border p-4">
        <div className="flex items-center">
          <Avatar className="bg-primary-500 h-9 w-9">
            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="ml-3">
              <p className="text-sm font-medium text-sidebar-foreground">{user.name}</p>
              <p className="text-xs text-sidebar-foreground/70">{getRoleDisplay(user.role)}</p>
            </div>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            className={cn(
              "text-sidebar-foreground hover:text-sidebar-foreground/80 hover:bg-sidebar-accent",
              collapsed ? "mx-auto" : "ml-auto"
            )}
            onClick={handleLogout}
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
