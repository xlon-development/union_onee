'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Download, Building2, Users, TrendingUp } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { analyticsApi } from '@/lib/api';

interface CoordinatorReport {
  total_schools: number;
  total_students: number;
  total_teachers: number;
  avg_progress: number;
  schools: Array<{
    id: string;
    name: string;
    city: string;
    student_count: number;
    progress: number;
  }>;
}

export default function RelatoriosCoordPage() {
  const [report, setReport] = useState<CoordinatorReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await analyticsApi.getCoordinatorReport();
        setReport(response.data.data);
      } catch (err) {
        console.error('Error loading report:', err);
        // Set empty report instead of error to allow page to render
        setReport({
          total_schools: 0,
          total_students: 0,
          total_teachers: 0,
          avg_progress: 0,
          schools: [],
        });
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

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Relatorios Regionais</h1>
            <p className="text-muted-foreground">Analise consolidada da sua regiao</p>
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
                  <p className="text-sm text-muted-foreground">Total de Escolas</p>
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
                  <p className="text-sm text-muted-foreground">Total de Alunos</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{(report?.total_students || 0).toLocaleString()}</p>
                </div>
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-secondary" />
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
              Desempenho por Escola
            </CardTitle>
          </CardHeader>
          <CardContent>
            {report?.schools && report.schools.length > 0 ? (
              <div className="space-y-4">
                {report.schools.map((escola) => (
                  <div key={escola.id}>
                    <div className="flex justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{escola.name}</span>
                      <span className="text-sm text-muted-foreground">{escola.progress}% | {escola.student_count} alunos</span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div className="bg-gradient-primary h-2 rounded-full" style={{ width: `${escola.progress}%` }} />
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
