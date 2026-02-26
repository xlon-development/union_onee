'use client';

import { useEffect, useState } from 'react';
import { Zap, TrendingDown, Upload, Download, Building2 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { analyticsApi } from '@/lib/api';

interface EnergyData {
  total_schools_with_data: number;
  avg_consumption_kwh: number;
  avg_reduction_percent: number;
  total_savings_kwh: number;
  municipalities: Array<{
    name: string;
    consumption: number;
    reduction: number;
  }>;
  top_schools: Array<{
    name: string;
    savings_kwh: number;
    reduction_percent: number;
  }>;
}

export default function EnergiaPage() {
  const [data, setData] = useState<EnergyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await analyticsApi.getDistributorEnergy();
        setData(response.data.data);
      } catch (err) {
        console.error('Error loading energy data:', err);
        setError('Nao foi possivel carregar os dados de energia');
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
            <h1 className="text-2xl font-bold text-foreground">Dados de Energia</h1>
            <p className="text-muted-foreground">Consumo e economia de energia das escolas</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Upload className="w-4 h-4 mr-2" />
              Importar Dados
            </Button>
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{data?.total_schools_with_data || 0}</p>
                  <p className="text-sm text-muted-foreground">Escolas com Dados</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{(data?.avg_consumption_kwh || 0).toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">kWh Medio/Mes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{data?.avg_reduction_percent || 0}%</p>
                  <p className="text-sm text-muted-foreground">Reducao Media</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{(data?.total_savings_kwh || 0).toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">kWh Economizados</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Consumo por Municipio
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data?.municipalities && data.municipalities.length > 0 ? (
                <div className="space-y-4">
                  {data.municipalities.map((municipio, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{municipio.name}</p>
                        <p className="text-sm text-muted-foreground">{municipio.consumption.toLocaleString()} kWh/mes total</p>
                      </div>
                      <span className="text-success font-medium">-{municipio.reduction}%</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Zap className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nenhum dado de consumo disponivel</p>
                  <p className="text-sm mt-1">Importe os dados de energia das escolas</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingDown className="w-5 h-5" />
                Escolas com Maior Economia
              </CardTitle>
            </CardHeader>
            <CardContent>
              {data?.top_schools && data.top_schools.length > 0 ? (
                <div className="space-y-4">
                  {data.top_schools.map((escola, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center text-sm font-bold text-success">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{escola.name}</p>
                          <p className="text-sm text-muted-foreground">{escola.savings_kwh} kWh economizados</p>
                        </div>
                      </div>
                      <span className="text-success font-bold">-{escola.reduction_percent}%</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <TrendingDown className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>Nenhuma escola com dados de economia</p>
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
