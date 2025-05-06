import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { PlusCircle, Search, Edit, Trash } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import MainLayout from '@/components/layout/main-layout';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

// Componente de formulário de embalagem temporário até criarmos o componente real
interface PackagingFormProps {
  onSuccess: () => void;
  onCancel: () => void;
  defaultValues?: Packaging;
  packagingId?: string;
  isEdit?: boolean;
}

function PackagingForm({ onSuccess, onCancel, defaultValues, packagingId, isEdit }: PackagingFormProps) {
  return (
    <div className="p-4">
      <div className="flex justify-end space-x-2 mt-4">
        <Button variant="outline" onClick={onCancel}>Cancelar</Button>
        <Button onClick={onSuccess}>{isEdit ? 'Salvar alterações' : 'Criar embalagem'}</Button>
      </div>
    </div>
  );
}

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
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [isNewPackagingDialogOpen, setIsNewPackagingDialogOpen] = useState(false);
  const [isEditPackagingDialogOpen, setIsEditPackagingDialogOpen] = useState(false);
  const [selectedPackaging, setSelectedPackaging] = useState<Packaging | null>(null);

  // Buscar dados de embalagens
  const { data: packagings = [], isLoading, refetch } = useQuery<Packaging[]>({
    queryKey: ['/api/packagings'],
  });

  // Filtrar embalagens com base na busca
  const filteredPackagings = packagings.filter(packaging => 
    packaging.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (packaging.supplier && packaging.supplier.toLowerCase().includes(searchQuery.toLowerCase())) ||
    packaging.material.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Handler para abrir o modal de edição de embalagem
  const handleEditPackaging = (packaging: Packaging) => {
    setSelectedPackaging(packaging);
    setIsEditPackagingDialogOpen(true);
  };

  const handlePackagingCreated = () => {
    setIsNewPackagingDialogOpen(false);
    refetch();
    toast({
      title: "Embalagem criada",
      description: "A embalagem foi adicionada com sucesso.",
    });
  };

  const handlePackagingUpdated = () => {
    setIsEditPackagingDialogOpen(false);
    refetch();
    toast({
      title: "Embalagem atualizada",
      description: "A embalagem foi atualizada com sucesso.",
    });
  };

  const formatCapacity = (capacity: number, unit: string) => {
    return `${capacity} ${unit}`;
  };

  return (
    <MainLayout>
      <div className="container mx-auto py-6">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Embalagens</h1>
            <p className="text-muted-foreground">
              Gerencie as embalagens disponíveis para os produtos
            </p>
          </div>
          <Button onClick={() => setIsNewPackagingDialogOpen(true)}>
            <PlusCircle className="h-4 w-4 mr-2" />
            Nova Embalagem
          </Button>
        </div>

        <div className="flex items-center mb-6">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Buscar embalagens..."
              className="pl-8"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin h-8 w-8 border-t-2 border-primary rounded-full"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPackagings.map((packaging) => (
              <Card key={packaging.id} className="overflow-hidden h-full flex flex-col">
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  {packaging.imageUrl ? (
                    <img
                      src={packaging.imageUrl}
                      alt={packaging.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      Sem imagem
                    </div>
                  )}
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-xl">{packaging.name}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col">
                  <div className="mb-2">
                    <Badge variant="outline" className="mr-1">
                      {formatCapacity(packaging.capacity, packaging.capacityUnit)}
                    </Badge>
                    <Badge variant="secondary" className="mr-1">
                      {packaging.material}
                    </Badge>
                  </div>
                  
                  {packaging.description && (
                    <p className="text-sm text-muted-foreground mb-3">
                      {packaging.description}
                    </p>
                  )}
                  
                  <Separator className="my-2" />
                  
                  <div className="text-sm">
                    <p><span className="font-medium">Fornecedor:</span> {packaging.supplier || 'Não informado'}</p>
                    <p><span className="font-medium">Preço:</span> R$ {packaging.price.toFixed(2)}</p>
                    <p><span className="font-medium">Estoque:</span> {packaging.stock} unidades</p>
                  </div>
                  
                  <div className="mt-auto pt-4 flex justify-end space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => handleEditPackaging(packaging)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Editar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}

            {filteredPackagings.length === 0 && (
              <div className="col-span-full py-10 text-center">
                <p className="text-muted-foreground">
                  Nenhuma embalagem encontrada
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modal para criar nova embalagem */}
      <Dialog open={isNewPackagingDialogOpen} onOpenChange={setIsNewPackagingDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Nova Embalagem</DialogTitle>
          </DialogHeader>
          <PackagingForm onSuccess={handlePackagingCreated} onCancel={() => setIsNewPackagingDialogOpen(false)} />
        </DialogContent>
      </Dialog>

      {/* Modal para editar embalagem */}
      <Dialog open={isEditPackagingDialogOpen} onOpenChange={setIsEditPackagingDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Editar Embalagem</DialogTitle>
          </DialogHeader>
          {selectedPackaging && (
            <PackagingForm 
              onSuccess={handlePackagingUpdated} 
              onCancel={() => setIsEditPackagingDialogOpen(false)}
              defaultValues={selectedPackaging}
              packagingId={selectedPackaging.id}
              isEdit
            />
          )}
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}