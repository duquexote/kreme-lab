import { useState, ReactNode } from "react";
import { useLocation } from "wouter";
import { X } from "lucide-react";
import Sidebar from "./sidebar";
import Header from "./header";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
  title?: string;
  onNewProject?: () => void;
}

export function Layout({ children, title, onNewProject }: LayoutProps) {
  const [location] = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setMobileMenuOpen(false);
  };

  // Get page title from current route
  const getPageTitle = () => {
    if (title) return title;
    
    if (location === "/") return "Dashboard";
    if (location === "/projects" || location.startsWith("/projects/")) return "Projetos";
    if (location === "/clients") return "Clientes";
    if (location === "/formulas") return "Fórmulas";
    if (location === "/designs") return "Designs";
    if (location === "/anvisa") return "ANVISA";
    if (location === "/production") return "Produção";
    if (location === "/labeling") return "Rotulagem";
    if (location === "/shipping") return "Expedição";
    if (location === "/reports") return "Relatórios";
    
    return "Kreme";
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop sidebar */}
      <div className="hidden md:flex md:flex-col md:w-64">
        <Sidebar />
      </div>
      
      {/* Mobile sidebar overlay */}
      <div 
        className={cn(
          "md:hidden fixed inset-0 z-40 bg-black bg-opacity-50 transition-opacity",
          mobileMenuOpen ? "block" : "hidden"
        )}
        onClick={closeMobileMenu}
      >
        {/* Mobile sidebar content - prevent clicks from propagating to overlay */}
        <div 
          className="relative flex-1 flex flex-col max-w-xs w-full bg-primary-700"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="absolute top-0 right-0 -mr-12 pt-2">
            <button 
              className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
              onClick={closeMobileMenu}
            >
              <span className="sr-only">Fechar menu</span>
              <X className="h-6 w-6 text-white" />
            </button>
          </div>
          
          <Sidebar isMobile={true} closeMobileMenu={closeMobileMenu} />
        </div>
      </div>
      
      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header 
          onMobileMenuToggle={toggleMobileMenu} 
          title={getPageTitle()}
          onNewProject={onNewProject} 
        />
        
        <main className="flex-1 overflow-y-auto bg-gray-50 p-4 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}

export default Layout;
