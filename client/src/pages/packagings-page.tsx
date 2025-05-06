import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PackagingForm } from "@/components/packagings/packaging-form";
import MainLayout from "@/components/layout/main-layout";
import { Edit, MoreVertical, Plus, Search, Tag } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// Interface para os dados de embalagem
interface Packaging {
  id: string;
  name: string;
  description: string | null;
  material: string;
  capacity: number;
  capacityUnit: 'ML' | 'L' | 'G' | 'KG';
  price: number;
  supplier: string | null;
  imageUrl: string | null;
  height: number | null;
  width: number | null;
  depth: number | null;
  labelWidth: number | null;
  labelHeight: number | null;
  stock: number;
  active: boolean;
}

export default function PackagingsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedPackaging, setSelectedPackaging] = useState<Packaging | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Buscar dados das embalagens
  const { data: packagings = [], isLoading, error } = useQuery<Packaging[]>({
    queryKey: ["/api/packagings"],
  });

  // Filtrar embalagens com base na pesquisa
  const filteredPackagings = packagings.filter((packaging) =>
    packaging.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    packaging.material.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (packaging.supplier && packaging.supplier.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  // Funções para abrir/fechar o formulário
  const handleAddPackaging = () => {
    setSelectedPackaging(null);
    setIsEditMode(false);
    setIsFormOpen(true);
  };

  const handleEditPackaging = (packaging: Packaging) => {
    setSelectedPackaging(packaging);
    setIsEditMode(true);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
  };

  // Formatação de capacidade com unidade
  const formatCapacity = (capacity: number, unit: 'ML' | 'L' | 'G' | 'KG') => {
    // Converter para unidades maiores se necessário
    if (unit === 'ML' && capacity >= 1000) {
      return `${(capacity / 1000).toFixed(1)}L`;
    } else if (unit === 'G' && capacity >= 1000) {
      return `${(capacity / 1000).toFixed(1)}KG`;
    }
    return `${capacity}${unit}`;
  };

  return (
    <MainLayout>
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Gerenciamento de Embalagens</h1>
          <Button onClick={handleAddPackaging}>
            <Plus className="mr-2 h-4 w-4" /> Nova Embalagem
          </Button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Buscar por nome, material ou fornecedor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {isLoading ? (
          <div className="text-center py-8">Carregando embalagens...</div>
        ) : error ? (
          <div className="text-center py-8 text-destructive">
            Erro ao carregar embalagens. Tente novamente mais tarde.
          </div>
        ) : filteredPackagings.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            {searchQuery ? "Nenhuma embalagem encontrada para esta busca." : "Nenhuma embalagem cadastrada."}
          </div>
        ) : (
          <div className="rounded-md border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12"></TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>Material</TableHead>
                  <TableHead>Capacidade</TableHead>
                  <TableHead>Preço (R$)</TableHead>
                  <TableHead>Estoque</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPackagings.map((packaging) => (
                  <TableRow key={packaging.id}>
                    <TableCell className="p-2">
                      {packaging.imageUrl ? (
                        <div className="h-10 w-10 rounded-md overflow-hidden bg-muted">
                          <img 
                            src={packaging.imageUrl} 
                            alt={packaging.name} 
                            className="h-full w-full object-contain"
                          />
                        </div>
                      ) : (
                        <div className="h-10 w-10 rounded-md flex items-center justify-center bg-muted text-muted-foreground">
                          <Tag className="h-5 w-5" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="font-medium">{packaging.name}</TableCell>
                    <TableCell>{packaging.material}</TableCell>
                    <TableCell>{formatCapacity(packaging.capacity, packaging.capacityUnit)}</TableCell>
                    <TableCell>{packaging.price.toFixed(2)}</TableCell>
                    <TableCell>
                      <span className={cn(
                        "font-medium",
                        packaging.stock <= 5 ? "text-destructive" : 
                        packaging.stock <= 20 ? "text-orange-500" : ""
                      )}>
                        {packaging.stock}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={packaging.active ? "default" : "outline"}>
                        {packaging.active ? "Ativo" : "Inativo"}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditPackaging(packaging)}>
                            <Edit className="h-4 w-4 mr-2" />
                            Editar
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Modal de formulário */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {isEditMode ? "Editar Embalagem" : "Nova Embalagem"}
            </DialogTitle>
          </DialogHeader>
          <PackagingForm
            onSuccess={handleCloseForm}
            onCancel={handleCloseForm}
            defaultValues={selectedPackaging || undefined}
            packagingId={selectedPackaging?.id}
            isEdit={isEditMode}
          />
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}