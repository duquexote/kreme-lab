import { Bell, Menu, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Link, useLocation } from "wouter";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface TopbarProps {
  onMenuButtonClick?: () => void;
}

export default function Topbar({ onMenuButtonClick }: TopbarProps) {
  const { user, logoutMutation } = useAuth();
  const [location] = useLocation();

  if (!user) {
    return null;
  }

  // Get page title from location
  const getPageTitle = () => {
    if (location === "/") return "Dashboard";
    if (location === "/projects") return "Projetos";
    if (location === "/clients") return "Clientes";
    if (location === "/packagings") return "Embalagens";
    if (location === "/formulas") return "Fórmulas";
    if (location === "/designs") return "Designs";
    if (location === "/anvisa") return "ANVISA";
    if (location === "/production") return "Produção";
    if (location === "/labeling") return "Rotulagem";
    if (location === "/shipping") return "Expedição";
    if (location === "/reports") return "Relatórios";

    return "Kreme";
  };

  // Get user initials for the avatar
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  // Check if we are on a page that has a new item button
  const showNewButton = () => {
    return [
      "/projects",
      "/clients", 
      "/packagings", 
      "/formulas"
    ].includes(location);
  };

  // Get the new item link based on location
  const getNewItemLink = () => {
    return location;
  };

  // Get the new item text based on location
  const getNewItemText = () => {
    if (location === "/projects") return "Novo Projeto";
    if (location === "/clients") return "Novo Cliente";
    if (location === "/packagings") return "Nova Embalagem";
    if (location === "/formulas") return "Nova Fórmula";
    return "Novo Item";
  };

  return (
    <header className="topbar h-16 w-full z-10 flex items-center justify-between px-4">
      <div className="flex items-center">
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden mr-2"
          onClick={onMenuButtonClick}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <h1 className="text-xl font-semibold">{getPageTitle()}</h1>
      </div>

      <div className="flex items-center space-x-3">
        {/* Only show search on certain pages */}
        {["/projects", "/clients", "/formulas"].includes(location) && (
          <div className="relative w-64 mr-4 hidden md:block">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar..."
              className="pl-8 bg-white focus:ring-primary"
            />
          </div>
        )}

        {/* New item button - only show on certain pages */}
        {showNewButton() && (
          <Button variant="default" asChild>
            <Link href={getNewItemLink()}>
              <span>{getNewItemText()}</span>
            </Link>
          </Button>
        )}

        {/* Notifications */}
        <Button 
          variant="ghost" 
          size="icon"
          className={cn(
            "relative",
            "topbar-button"
          )}
        >
          <Bell className="topbar-icon" />
          <span className="absolute top-1 right-1 flex h-2 w-2 rounded-full bg-destructive"></span>
        </Button>

        {/* User menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-9 w-9 rounded-full">
              <Avatar className="h-9 w-9 border border-primary-foreground">
                <AvatarFallback className="bg-primary text-primary-foreground">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Minha Conta</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem>Perfil</DropdownMenuItem>
            <DropdownMenuItem>Configurações</DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}