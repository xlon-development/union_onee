'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Download, Building2, UserCheck, TrendingUp } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { analyticsApi } from '@/lib/api';

interface ArticulatorReport {
  total_schools: number;
  total_visits: number;
  avg_progress: number;
  schools: Array<{
    id: string;
    name: string;
    status: string;
    progress: number;
  }>;
}

export default function RelatoriosArticuladorPage() {
  const [report, setReport] = useState<ArticulatorReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await analyticsApi.getArticulatorReport();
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

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'em_dia': return 'text-success';
      case 'atencao': return 'text-accent';
      case 'critico': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'em_dia': return 'Em dia';
      case 'atencao': return 'Atencao';
      case 'critico': return 'Critico';
      default: return 'Pendente';
    }
  };

  const getProgressBarClass = (status: string) => {
    switch (status) {
      case 'em_dia': return 'bg-success';
      case 'atencao': return 'bg-accent';
      case 'critico': return 'bg-destructive';
      default: return 'bg-muted';
    }
  };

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
            <h1 className="text-2xl font-bold text-foreground">Relatorios de Articulacao</h1>
            <p className="text-muted-foreground">Acompanhe suas atividades e resultados</p>
          </div>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Escolas Acompanhadas</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{report?.total_schools || 0}</p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Visitas Realizadas</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{report?.total_visits || 0}</p>
                </div>
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <UserCheck className="w-6 h-6 text-secondary" />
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
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Status das Escolas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {report?.schools && report.schools.length > 0 ? (
              <div className="space-y-4">
                {report.schools.map((escola) => (
                  <div key={escola.id}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{escola.name}</span>
                      <span className={`text-sm ${getStatusStyle(escola.status)}`}>
                        {getStatusLabel(escola.status)} - {escola.progress}%
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getProgressBarClass(escola.status)}`}
                        style={{ width: `${escola.progress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma escola encontrada</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
