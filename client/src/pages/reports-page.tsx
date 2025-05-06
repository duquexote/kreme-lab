import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Layout from "@/components/layout/layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Loader2, FileDown } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface ReportFilterOptions {
  period: "week" | "month" | "quarter" | "year" | "all";
  category?: string;
}

interface ProjectStatusCount {
  status: string;
  count: number;
  color: string;
}

interface ProjectsByTimeData {
  month: string;
  projects: number;
  products: number;
}

interface ProjectEfficiencyData {
  name: string;
  onTime: number;
  delayed: number;
}

const COLORS = ["#22c55e", "#3b82f6", "#eab308", "#ef4444", "#9333ea", "#ec4899", "#14b8a6", "#f97316"];

export default function ReportsPage() {
  const [filter, setFilter] = useState<ReportFilterOptions>({ period: "month" });

  // Projects by status
  const { data: projectStatusData = [], isLoading: isLoadingStatusData } = useQuery<ProjectStatusCount[]>({
    queryKey: ['/api/reports/projects-by-status', filter],
  });

  // Projects by time
  const { data: projectsByTimeData = [], isLoading: isLoadingTimeData } = useQuery<ProjectsByTimeData[]>({
    queryKey: ['/api/reports/projects-by-time', filter],
  });

  // Project efficiency
  const { data: projectEfficiencyData = [], isLoading: isLoadingEfficiencyData } = useQuery<ProjectEfficiencyData[]>({
    queryKey: ['/api/reports/project-efficiency', filter],
  });

  // Handle period change
  const handlePeriodChange = (value: string) => {
    setFilter(prev => ({ ...prev, period: value as ReportFilterOptions["period"] }));
  };

  // Export to CSV
  const handleExportCSV = () => {
    // Would trigger a download of the report data
    alert("Esta funcionalidade exportaria os dados do relatório em formato CSV.");
  };

  return (
    <Layout>
      <div className="flex flex-col space-y-6">
        {/* Page title */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Relatórios</h1>
            <p className="mt-1 text-sm text-gray-500">Análise e estatísticas dos projetos</p>
          </div>

          <div className="mt-4 md:mt-0 flex items-center space-x-4">
            <Select value={filter.period} onValueChange={handlePeriodChange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Selecione o período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="week">Últimos 7 dias</SelectItem>
                <SelectItem value="month">Último mês</SelectItem>
                <SelectItem value="quarter">Último trimestre</SelectItem>
                <SelectItem value="year">Último ano</SelectItem>
                <SelectItem value="all">Todo o período</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              className="flex items-center gap-2"
              onClick={handleExportCSV}
            >
              <FileDown className="h-4 w-4" />
              Exportar CSV
            </Button>
          </div>
        </div>

        {/* Reports tabs */}
        <Tabs defaultValue="status">
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="status">Status dos Projetos</TabsTrigger>
            <TabsTrigger value="timeline">Projetos por Período</TabsTrigger>
            <TabsTrigger value="efficiency">Eficiência dos Projetos</TabsTrigger>
          </TabsList>

          {/* Projects by Status */}
          <TabsContent value="status">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Pie chart */}
              <Card>
                <CardHeader className="p-4 border-b border-gray-200">
                  <CardTitle>Distribuição de Projetos por Status</CardTitle>
                  <CardDescription>Visão geral dos projetos em cada fase</CardDescription>
                </CardHeader>
                <CardContent className="p-4">
                  {isLoadingStatusData ? (
                    <div className="flex justify-center py-12">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : projectStatusData.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      Nenhum dado disponível
                    </div>
                  ) : (
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={projectStatusData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="count"
                            nameKey="status"
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                          >
                            {projectStatusData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Status table */}
              <Card>
                <CardHeader className="p-4 border-b border-gray-200">
                  <CardTitle>Número de Projetos por Status</CardTitle>
                  <CardDescription>Detalhamento quantitativo por fase</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                  {isLoadingStatusData ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                  ) : projectStatusData.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      Nenhum dado disponível
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Quantidade</TableHead>
                          <TableHead className="text-right">Percentual</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {projectStatusData.map((item, index) => {
                          const total = projectStatusData.reduce((sum, item) => sum + item.count, 0);
                          const percentage = total > 0 ? (item.count / total * 100).toFixed(1) : "0.0";
                          
                          return (
                            <TableRow key={index}>
                              <TableCell className="font-medium">
                                <div className="flex items-center">
                                  <div 
                                    className="w-3 h-3 rounded-full mr-2" 
                                    style={{ backgroundColor: item.color || COLORS[index % COLORS.length] }}
                                  ></div>
                                  {item.status}
                                </div>
                              </TableCell>
                              <TableCell className="text-right">{item.count}</TableCell>
                              <TableCell className="text-right">{percentage}%</TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Projects by Timeline */}
          <TabsContent value="timeline">
            <Card>
              <CardHeader className="p-4 border-b border-gray-200">
                <CardTitle>Projetos Criados Por Período</CardTitle>
                <CardDescription>Evolução temporal dos projetos e produtos</CardDescription>
              </CardHeader>
              <CardContent className="p-4">
                {isLoadingTimeData ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : projectsByTimeData.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    Nenhum dado disponível
                  </div>
                ) : (
                  <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={projectsByTimeData}
                        margin={{
                          top: 20,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="projects" name="Projetos" fill="#16a34a" />
                        <Bar dataKey="products" name="Produtos" fill="#3b82f6" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Project Efficiency */}
          <TabsContent value="efficiency">
            <Card>
              <CardHeader className="p-4 border-b border-gray-200">
                <CardTitle>Eficiência dos Projetos</CardTitle>
                <CardDescription>Projetos concluídos no prazo vs. atrasados</CardDescription>
              </CardHeader>
              <CardContent className="p-4">
                {isLoadingEfficiencyData ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : projectEfficiencyData.length === 0 ? (
                  <div className="text-center py-12 text-gray-500">
                    Nenhum dado disponível
                  </div>
                ) : (
                  <div className="h-96">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={projectEfficiencyData}
                        margin={{
                          top: 20,
                          right: 30,
                          left: 20,
                          bottom: 5,
                        }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="onTime" name="No Prazo" fill="#16a34a" />
                        <Bar dataKey="delayed" name="Atrasados" fill="#ef4444" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
