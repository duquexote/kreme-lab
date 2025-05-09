import { ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import { Topbar } from "./topbar";
import { Sidebar } from "./sidebar";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

interface MainLayoutProps {
  children: ReactNode;
  className?: string;
}

export default function MainLayout({ children, className }: MainLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);

  const toggleSidebar = () => {
    setCollapsed(!collapsed);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Desktop Sidebar */}
      <div 
        className={cn(
          "hidden md:block transition-all duration-300 ease-in-out",
          collapsed ? "w-[80px]" : "w-[300px]"
        )}
      >
        <Sidebar collapsed={collapsed} />
      </div>

      {/* Mobile Sidebar */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden absolute top-4 left-4 z-50">
            <Menu className="h-5 w-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="p-0">
          <Sidebar isMobile />
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        <Topbar onToggleSidebar={toggleSidebar} isSidebarCollapsed={collapsed} />
        <div className={cn("flex-1 overflow-auto bg-background", className)}>
          {children}
        </div>
      </div>
    </div>
  );
}