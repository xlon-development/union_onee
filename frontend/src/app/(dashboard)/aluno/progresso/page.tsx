'use client';

import { useEffect, useState } from 'react';
import { BarChart3, Trophy, Clock, Target, BookOpen, CheckCircle, Award, TrendingUp } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { pedagogyApi } from '@/lib/api';

interface ProgressStats {
  total_time_sec: number;
  total_contents: number;
  completed_contents: number;
  total_score: number;
  badges_earned: number;
}

interface Badge {
  id: string;
  name: string;
  description: string;
  icon_url?: string;
  earned_at: string;
}

interface ModuleProgress {
  module_id: string;
  module_name: string;
  progress: number;
}

export default function ProgressoPage() {
  const [stats, setStats] = useState<ProgressStats | null>(null);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [modules, setModules] = useState<ModuleProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProgress() {
      try {
        const progressRes = await pedagogyApi.getProgress();
        const data = progressRes.data.data;

        setStats({
          total_time_sec: data?.total_time_sec || 0,
          total_contents: data?.total_contents || 0,
          completed_contents: data?.completed_contents || 0,
          total_score: data?.total_score || 0,
          badges_earned: data?.badges?.length || 0,
        });
        setBadges(data?.badges || []);
        setModules(data?.modules || []);
      } catch (err) {
        console.error('Failed to load progress:', err);
        setError('Nao foi possivel carregar o progresso');
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}min`;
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

  const completionPercentage = stats && stats.total_contents > 0
    ? Math.round((stats.completed_contents / stats.total_contents) * 100)
    : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">Meu Progresso</h1>
          <p className="text-muted-foreground">Acompanhe seu desempenho na ONEE 2026</p>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Target className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{completionPercentage}%</p>
                  <p className="text-sm text-muted-foreground">Conclusao</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.completed_contents}/{stats?.total_contents}</p>
                  <p className="text-sm text-muted-foreground">Conteudos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{formatTime(stats?.total_time_sec || 0)}</p>
                  <p className="text-sm text-muted-foreground">Tempo de Estudo</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.total_score}</p>
                  <p className="text-sm text-muted-foreground">Pontos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Progress Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Progresso Geral
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Progress Bar */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Trilha de Aprendizado</span>
                  <span className="text-sm text-muted-foreground">{completionPercentage}% completo</span>
                </div>
                <div className="w-full bg-muted rounded-full h-4">
                  <div
                    className="bg-gradient-primary h-4 rounded-full transition-all"
                    style={{ width: `${completionPercentage}%` }}
                  />
                </div>
              </div>

              {/* Modules Progress */}
              <div className="grid gap-3">
                {modules.length > 0 ? (
                  modules.map((module) => (
                    <div key={module.module_id} className="flex items-center gap-4">
                      <div className="w-40 text-sm truncate">{module.module_name}</div>
                      <div className="flex-1">
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all ${module.progress === 100 ? 'bg-success' : 'bg-primary'}`}
                            style={{ width: `${module.progress}%` }}
                          />
                        </div>
                      </div>
                      <div className="w-12 text-right text-sm text-muted-foreground">
                        {module.progress}%
                      </div>
                      {module.progress === 100 && <CheckCircle className="w-4 h-4 text-success" />}
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Nenhum modulo iniciado ainda
                  </p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Badges */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              Conquistas ({badges.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {badges.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {badges.map((badge) => (
                  <div key={badge.id} className="p-4 bg-muted/50 rounded-xl text-center">
                    <div className="w-16 h-16 mx-auto mb-3 bg-gradient-primary rounded-full flex items-center justify-center">
                      <Award className="w-8 h-8 text-white" />
                    </div>
                    <p className="font-medium">{badge.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">{badge.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(badge.earned_at).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Award className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma conquista ainda</p>
                <p className="text-sm">Continue estudando para desbloquear!</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
