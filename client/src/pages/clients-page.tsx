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
import ClientForm from "@/components/clients/client-form";
import { Loader2, Plus, Search, Edit, User } from "lucide-react";

interface Client {
  id: string;
  name: string;
  cnpj: string;
  email: string;
  phone: string;
  contactName: string;
  createdAt: string;
  active: boolean;
}

export default function ClientsPage() {
  const [isNewClientDialogOpen, setIsNewClientDialogOpen] = useState(false);
  const [isEditClientDialogOpen, setIsEditClientDialogOpen] = useState(false);
  const [editClient, setEditClient] = useState<Client | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Get clients
  const { data: clients = [], isLoading } = useQuery<Client[]>({
    queryKey: ['/api/clients'],
  });
  
  // Filter clients
  const filteredClients = clients.filter((client) => {
    return client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      client.cnpj.includes(searchQuery) ||
      (client.email?.toLowerCase().includes(searchQuery.toLowerCase()) || false) ||
      (client.contactName?.toLowerCase().includes(searchQuery.toLowerCase()) || false);
  });
  
  // Format CNPJ
  const formatCNPJ = (cnpj: string) => {
    return cnpj.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
  };
  
  const handleNewClient = () => {
    setIsNewClientDialogOpen(true);
  };
  
  const handleEditClient = (client: Client) => {
    setEditClient(client);
    setIsEditClientDialogOpen(true);
  };
  
  const handleClientCreated = () => {
    setIsNewClientDialogOpen(false);
  };
  
  const handleClientUpdated = () => {
    setIsEditClientDialogOpen(false);
    setEditClient(null);
  };
  
  return (
    <Layout>
      <div className="flex flex-col space-y-6">
        {/* Page title */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
            <p className="mt-1 text-sm text-gray-500">Gerenciar todos os clientes</p>
          </div>
          
          <div className="mt-4 md:mt-0">
            <Button 
              className="flex items-center gap-2"
              onClick={handleNewClient}
            >
              <Plus className="h-4 w-4" />
              Novo Cliente
            </Button>
          </div>
        </div>
        
        {/* Search bar */}
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input 
                placeholder="Buscar clientes por nome, CNPJ, email ou contato..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
        
        {/* Clients list */}
        <Card>
          <CardHeader className="p-4 border-b border-gray-200">
            <CardTitle>Lista de Clientes</CardTitle>
            <CardDescription>Todos os clientes cadastrados no sistema</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredClients.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Nenhum cliente encontrado
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>CNPJ</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Telefone</TableHead>
                      <TableHead>Contato</TableHead>
                      <TableHead>Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredClients.map((client) => (
                      <TableRow key={client.id}>
                        <TableCell className="font-medium">{client.name}</TableCell>
                        <TableCell>{formatCNPJ(client.cnpj)}</TableCell>
                        <TableCell>{client.email || '-'}</TableCell>
                        <TableCell>{client.phone || '-'}</TableCell>
                        <TableCell>{client.contactName || '-'}</TableCell>
                        <TableCell>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex items-center gap-2"
                            onClick={() => handleEditClient(client)}
                          >
                            <Edit className="h-3 w-3" />
                            Editar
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
      
      {/* New Client Dialog */}
      <Dialog open={isNewClientDialogOpen} onOpenChange={setIsNewClientDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Novo Cliente</DialogTitle>
          </DialogHeader>
          <ClientForm onSuccess={handleClientCreated} onCancel={() => setIsNewClientDialogOpen(false)} />
        </DialogContent>
      </Dialog>
      
      {/* Edit Client Dialog */}
      {editClient && (
        <Dialog open={isEditClientDialogOpen} onOpenChange={setIsEditClientDialogOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Editar Cliente</DialogTitle>
            </DialogHeader>
            <ClientForm 
              clientId={editClient.id} 
              isEdit 
              defaultValues={{
                name: editClient.name,
                cnpj: editClient.cnpj,
                email: editClient.email,
                phone: editClient.phone,
                contactName: editClient.contactName,
                address: (editClient as any).address,
              }}
              onSuccess={handleClientUpdated} 
              onCancel={() => setIsEditClientDialogOpen(false)} 
            />
          </DialogContent>
        </Dialog>
      )}
    </Layout>
  );
}
