'use client';

import { useEffect, useState } from 'react';
import { Users, GraduationCap, FileText, TrendingUp, Activity, BarChart3 } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { analyticsApi } from '@/lib/api';

interface DashboardStats {
  enrollments: {
    total: number;
    students: number;
    teachers: number;
    schools: number;
  };
  engagement: {
    accessed: number;
    completed: number;
    completion_rate: number;
  };
  exams: {
    taken: number;
    avg_score: number;
    passed: number;
  };
  concurrent: number;
}

interface StateSummary {
  state_code: string;
  total_students: number;
  total_teachers: number;
  total_schools: number;
  completed_students: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [states, setStates] = useState<StateSummary[]>([]);
  const [realtime, setRealtime] = useState<{ concurrent_users: number; exams_in_progress: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [dashboardRes, statesRes, realtimeRes] = await Promise.all([
          analyticsApi.getDashboard(),
          analyticsApi.getStateSummary(),
          analyticsApi.getRealtime(),
        ]);

        setStats(dashboardRes.data.data);
        setStates(statesRes.data.data || []);
        setRealtime(realtimeRes.data.data);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();

    // Refresh realtime data every 30 seconds
    const interval = setInterval(async () => {
      try {
        const res = await analyticsApi.getRealtime();
        setRealtime(res.data.data);
      } catch (error) {
        console.error('Failed to refresh realtime:', error);
      }
    }, 30000);

    return () => clearInterval(interval);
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
      <div className="space-y-8 animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="text-muted-foreground">Visao geral da ONEE 2026</p>
          </div>

          {/* Realtime indicator */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-success-50 text-success rounded-lg">
              <Activity className="w-4 h-4 animate-pulse" />
              <span className="font-medium">{realtime?.concurrent_users || 0}</span>
              <span className="text-sm">usuarios online</span>
            </div>
          </div>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover:shadow-databox transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Total Inscritos</p>
                  <p className="text-3xl font-bold">{stats?.enrollments.total.toLocaleString()}</p>
                </div>
                <div className="w-14 h-14 bg-primary-100 rounded-2xl flex items-center justify-center">
                  <Users className="w-7 h-7 text-primary" />
                </div>
              </div>
              <div className="mt-4 flex items-center gap-4 text-sm">
                <span>{stats?.enrollments.students.toLocaleString()} alunos</span>
                <span className="text-muted-foreground">|</span>
                <span>{stats?.enrollments.teachers.toLocaleString()} professores</span>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-databox transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Escolas</p>
                  <p className="text-3xl font-bold">{stats?.enrollments.schools.toLocaleString()}</p>
                </div>
                <div className="w-14 h-14 bg-accent-100 rounded-2xl flex items-center justify-center">
                  <GraduationCap className="w-7 h-7 text-accent" />
                </div>
              </div>
              <div className="mt-4 text-sm text-muted-foreground">
                Participantes em todo Brasil
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-databox transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Provas Realizadas</p>
                  <p className="text-3xl font-bold">{stats?.exams.taken.toLocaleString()}</p>
                </div>
                <div className="w-14 h-14 bg-success-100 rounded-2xl flex items-center justify-center">
                  <FileText className="w-7 h-7 text-success" />
                </div>
              </div>
              <div className="mt-4 text-sm">
                <span className="text-success font-medium">{stats?.exams.passed.toLocaleString()}</span>
                <span className="text-muted-foreground"> aprovados</span>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-databox transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Taxa de Conclusao</p>
                  <p className="text-3xl font-bold">{stats?.engagement.completion_rate}%</p>
                </div>
                <div className="w-14 h-14 bg-purple-100 rounded-2xl flex items-center justify-center">
                  <TrendingUp className="w-7 h-7 text-purple-600" />
                </div>
              </div>
              <div className="mt-4 text-sm text-muted-foreground">
                {stats?.engagement.completed.toLocaleString()} completaram a jornada
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Tables */}
        <div className="grid lg:grid-cols-2 gap-8">
          {/* State Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Participacao por Estado
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {states.slice(0, 10).map((state) => (
                  <div key={state.state_code} className="flex items-center gap-4">
                    <span className="w-8 font-medium">{state.state_code}</span>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span>{state.total_students.toLocaleString()} alunos</span>
                        <span className="text-muted-foreground">
                          {state.total_schools} escolas
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-gradient-primary h-2 rounded-full"
                          style={{
                            width: `${Math.min(100, (state.total_students / (states[0]?.total_students || 1)) * 100)}%`
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Realtime Activity */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5" />
                Atividade em Tempo Real
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-6 bg-muted/50 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-muted-foreground">Usuarios Online</span>
                    <span className="text-2xl font-bold">{realtime?.concurrent_users || 0}</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3">
                    <div
                      className="bg-success h-3 rounded-full transition-all"
                      style={{
                        width: `${Math.min(100, ((realtime?.concurrent_users || 0) / 1000) * 100)}%`
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Meta: 100.000 usuarios simultaneos
                  </p>
                </div>

                <div className="p-6 bg-muted/50 rounded-xl">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-muted-foreground">Provas em Andamento</span>
                    <span className="text-2xl font-bold">{realtime?.exams_in_progress || 0}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-primary-50 rounded-xl text-center">
                    <p className="text-2xl font-bold text-primary">
                      {stats?.exams.avg_score?.toFixed(1)}%
                    </p>
                    <p className="text-sm text-muted-foreground">Media de Notas</p>
                  </div>
                  <div className="p-4 bg-success-50 rounded-xl text-center">
                    <p className="text-2xl font-bold text-success">
                      {stats?.engagement.accessed.toLocaleString()}
                    </p>
                    <p className="text-sm text-muted-foreground">Acessaram</p>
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
