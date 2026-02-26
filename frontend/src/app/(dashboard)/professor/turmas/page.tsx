'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Users, TrendingUp, Eye, MoreVertical } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { enrollmentApi } from '@/lib/api';

interface Turma {
  id: string;
  name: string;
  grade_level: string;
  school_name: string;
  total_students: number;
  active_students: number;
  avg_progress: number;
  avg_score: number;
}

export default function TurmasPage() {
  const [turmas, setTurmas] = useState<Turma[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await enrollmentApi.getTeacherClasses();
        const classes = response.data.data || [];
        setTurmas(classes.map((c: Record<string, unknown>) => ({
          id: c.id || c.class_id,
          name: c.name || c.class_name || `${c.grade_level}o Ano`,
          grade_level: c.grade_level,
          school_name: c.school_name || 'Escola',
          total_students: c.total_students || 0,
          active_students: c.active_students || c.total_students || 0,
          avg_progress: c.avg_progress || 0,
          avg_score: c.avg_score || 0,
        })));
      } catch (err) {
        console.error('Error loading classes:', err);
        setError('Nao foi possivel carregar as turmas');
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
            <h1 className="text-2xl font-bold text-foreground">Minhas Turmas</h1>
            <p className="text-muted-foreground">Gerencie suas turmas e acompanhe o progresso</p>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{turmas.length}</p>
                  <p className="text-sm text-muted-foreground">Turmas</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{turmas.reduce((acc, t) => acc + t.total_students, 0)}</p>
                  <p className="text-sm text-muted-foreground">Total de Alunos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {Math.round(turmas.reduce((acc, t) => acc + t.avg_progress, 0) / turmas.length)}%
                  </p>
                  <p className="text-sm text-muted-foreground">Progresso Medio</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Turmas List */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Turmas</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {turmas.map((turma) => (
                <div key={turma.id} className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-foreground">{turma.name}</h3>
                        <span className="px-2 py-0.5 bg-primary-100 text-primary rounded-full text-xs font-medium">
                          {turma.grade_level}o Ano
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">{turma.school_name}</p>
                      <div className="flex items-center gap-6 text-sm">
                        <span className="text-foreground">
                          <strong>{turma.active_students}</strong>/{turma.total_students} alunos ativos
                        </span>
                        <span className="text-foreground">
                          Pontuacao media: <strong className="text-primary">{turma.avg_score}</strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right mr-4">
                        <p className="text-2xl font-bold text-primary">{turma.avg_progress}%</p>
                        <p className="text-xs text-muted-foreground">progresso</p>
                      </div>
                      <Link href={`/professor/turmas/${turma.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-2" />
                          Ver Detalhes
                        </Button>
                      </Link>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-4">
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-gradient-primary h-2 rounded-full transition-all"
                        style={{ width: `${turma.avg_progress}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
