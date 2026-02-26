'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Download, TrendingUp, Users, Award, FileText } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { analyticsApi } from '@/lib/api';

interface ClassData {
  class_name: string;
  grade_level: string;
  progress: number;
  avg_score: number;
  student_count: number;
}

interface ReportData {
  total_students: number;
  avg_progress: number;
  avg_score: number;
  completion_rate: number;
  top_performers: number;
  needs_attention: number;
  classes: ClassData[];
}

export default function RelatoriosProfessorPage() {
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await analyticsApi.getTeacherReport();
        setData(response.data.data);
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
            <h1 className="text-2xl font-bold text-foreground">Relatorios</h1>
            <p className="text-muted-foreground">Analise o desempenho das suas turmas</p>
          </div>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Exportar
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Total de Alunos</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{data?.total_students || 0}</p>
                </div>
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Progresso Medio</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{data?.avg_progress || 0}%</p>
                </div>
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-secondary" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pontuacao Media</p>
                  <p className="text-3xl font-bold text-foreground mt-1">{data?.avg_score || 0}</p>
                </div>
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <Award className="w-6 h-6 text-success" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Desempenho por Turma
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data?.classes && data.classes.length > 0 ? (
                  data.classes.map((turma, index) => (
                    <div key={index}>
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-foreground">
                          {turma.class_name} ({turma.grade_level}o Ano)
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {turma.progress}% | {turma.avg_score} pts
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-gradient-primary h-2 rounded-full"
                          style={{ width: `${turma.progress}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground text-center py-4">Nenhuma turma encontrada</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Alertas e Acoes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-success-100 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-success" />
                    <div>
                      <p className="font-medium text-foreground">{data?.top_performers || 0} alunos destaque</p>
                      <p className="text-sm text-muted-foreground">Acima de 800 pontos</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-accent-100 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-accent" />
                    <div>
                      <p className="font-medium text-foreground">{data?.needs_attention || 0} alunos precisam de atencao</p>
                      <p className="text-sm text-muted-foreground">Abaixo de 400 pontos ou inativos</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-secondary-100 rounded-lg">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-secondary" />
                    <div>
                      <p className="font-medium text-foreground">{data?.completion_rate || 0}% de taxa de conclusao</p>
                      <p className="text-sm text-muted-foreground">Alunos que completaram a trilha</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
