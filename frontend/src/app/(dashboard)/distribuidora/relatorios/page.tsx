'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Download, Zap, Building2, TrendingUp, MapPin } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { analyticsApi } from '@/lib/api';

interface DistributorReport {
  total_municipalities: number;
  total_schools: number;
  total_students: number;
  avg_progress: number;
  energy_savings_kwh: number;
  municipalities: Array<{
    id: string;
    name: string;
    schools_count: number;
    progress: number;
    energy_reduction: number;
  }>;
}

export default function RelatoriosDistribuidoraPage() {
  const [report, setReport] = useState<DistributorReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await analyticsApi.getDistributorReport();
        setReport(response.data.data);
      } catch (err) {
        console.error('Error loading report:', err);
        setError('Nao foi possivel carregar o relatorio');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="spinner spinner-lg" />
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={() => window.location.reload()}>Tentar Novamente</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Relatorios da Distribuidora</h1>
            <p className="text-muted-foreground">Analises e metricas consolidadas</p>
          </div>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar PDF
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Municipios</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{report?.total_municipalities || 0}</p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Escolas</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{report?.total_schools || 0}</p>
                </div>
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Progresso Medio</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{report?.avg_progress || 0}%</p>
                </div>
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Economia Total</p>
                  <p className="text-3xl font-bold text-foreground mt-1">
                    {report?.energy_savings_kwh ? `${(report.energy_savings_kwh / 1000).toFixed(0)}k kWh` : '0 kWh'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-accent" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Progresso por Municipio
              </CardTitle>
            </CardHeader>
            <CardContent>
              {report?.municipalities && report.municipalities.length > 0 ? (
                <div className="space-y-4">
                  {report.municipalities.map((municipio) => (
                    <div key={municipio.id}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">{municipio.name}</span>
                        <span className="text-sm text-muted-foreground">{municipio.progress}% | {municipio.schools_count} escolas</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className="bg-gradient-primary h-2 rounded-full" style={{ width: `${municipio.progress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nenhum municipio encontrado</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Reducao de Consumo
              </CardTitle>
            </CardHeader>
            <CardContent>
              {report?.municipalities && report.municipalities.filter(m => m.energy_reduction > 0).length > 0 ? (
                <div className="space-y-4">
                  {report.municipalities
                    .filter(m => m.energy_reduction > 0)
                    .sort((a, b) => b.energy_reduction - a.energy_reduction)
                    .map((municipio) => (
                      <div key={municipio.id}>
                        <div className="flex justify-between mb-1">
                          <span className="text-sm font-medium text-foreground">{municipio.name}</span>
                          <span className="text-sm text-success">-{municipio.energy_reduction}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div className="bg-success h-2 rounded-full" style={{ width: `${municipio.energy_reduction * 5}%` }} />
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Zap className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nenhum dado de reducao disponivel</p>
                  <p className="text-sm mt-1">Os dados serao exibidos apos importacao</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
