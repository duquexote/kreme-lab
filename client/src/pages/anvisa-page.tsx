import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout/layout";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Loader2, Search, Eye, Download } from "lucide-react";
import StatusBadge from "@/components/shared/status-badge";
import AnvisaForm from "@/components/anvisa/anvisa-form";

interface AnvisaNotification {
  id: string;
  processNumber: string | null;
  status: string;
  paymentSlipUrl: string | null;
  paymentSlipCode: string | null;
  paymentDueDate: string | null;
  paymentDate: string | null;
  notificationDate: string | null;
  project: {
    id: string;
    name: string;
  };
  notifier: {
    id: string;
    name: string;
  };
  createdAt: string;
  updatedAt: string;
}

export default function AnvisaPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewAnvisaId, setViewAnvisaId] = useState<string | null>(null);
  
  // Get ANVISA notifications
  const { data: anvisaNotifications = [], isLoading } = useQuery<AnvisaNotification[]>({
    queryKey: ['/api/anvisa'],
  });
  
  // Filter notifications
  const filteredNotifications = anvisaNotifications.filter((notification) => {
    return (notification.processNumber?.includes(searchQuery) || false) ||
      notification.project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (notification.paymentSlipCode?.includes(searchQuery) || false);
  });
  
  const handleViewAnvisa = (id: string) => {
    setViewAnvisaId(id);
  };
  
  // Format date
  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('pt-BR');
  };
  
  return (
    <Layout>
      <div className="flex flex-col space-y-6">
        {/* Page title */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">ANVISA</h1>
            <p className="mt-1 text-sm text-gray-500">Gerenciar notificações ANVISA</p>
          </div>
        </div>
        
        {/* Search bar */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Buscar notificações por número de processo, projeto ou código de pagamento..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
        
        {/* ANVISA notifications list */}
        <Card>
          <CardHeader className="p-4 border-b border-gray-200">
            <CardTitle>Lista de Notificações ANVISA</CardTitle>
            <CardDescription>Todas as notificações no sistema</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhuma notificação encontrada
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Projeto</TableHead>
                      <TableHead>Número do Processo</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Vencimento</TableHead>
                      <TableHead>Pagamento</TableHead>
                      <TableHead>Notificado em</TableHead>
                      <TableHead>Notificador</TableHead>
                      <TableHead>Boleto</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredNotifications.map((notification) => (
                      <TableRow key={notification.id}>
                        <TableCell className="font-medium">{notification.project.name}</TableCell>
                        <TableCell>{notification.processNumber || "-"}</TableCell>
                        <TableCell>
                          <StatusBadge status={notification.status as any} />
                        </TableCell>
                        <TableCell>{formatDate(notification.paymentDueDate)}</TableCell>
                        <TableCell>{formatDate(notification.paymentDate)}</TableCell>
                        <TableCell>{formatDate(notification.notificationDate)}</TableCell>
                        <TableCell>{notification.notifier.name}</TableCell>
                        <TableCell>
                          {notification.paymentSlipUrl ? (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              className="flex items-center gap-2"
                              asChild
                            >
                              <a href={notification.paymentSlipUrl} target="_blank" rel="noopener noreferrer">
                                <Download className="h-3 w-3" />
                                Ver
                              </a>
                            </Button>
                          ) : (
                            "-"
                          )}
                        </TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() => handleViewAnvisa(notification.id)}
                          >
                            <Eye className="h-3 w-3" />
                            Visualizar
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      {/* View ANVISA Dialog */}
      <Dialog open={!!viewAnvisaId} onOpenChange={(open) => !open && setViewAnvisaId(null)}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Notificação ANVISA</DialogTitle>
          </DialogHeader>
          {viewAnvisaId && (
            <AnvisaForm 
              anvisaId={viewAnvisaId} 
              readOnly 
            />
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
