import { ReactNode, useState } from 'react';
import { cn } from '@/lib/utils';
import Topbar from './topbar';
import Sidebar from './sidebar';

interface MainLayoutProps {
  children: ReactNode;
  className?: string;
}

export default function MainLayout({ children, className }: MainLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Sidebar */}
      <div
        className={cn(
          "h-screen transition-all duration-300 ease-in-out border-r",
          isSidebarOpen ? "w-64" : "w-0 md:w-16",
        )}
      >
        <Sidebar collapsed={!isSidebarOpen} />
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 h-screen overflow-hidden">
        <Topbar onMenuButtonClick={toggleSidebar} />
        
        <main className={cn("flex-1 overflow-auto", className)}>
          {children}
        </main>
      </div>
    </div>
  );
}