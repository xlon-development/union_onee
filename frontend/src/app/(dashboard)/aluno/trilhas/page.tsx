'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Clock, CheckCircle, Play, Lock } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, Button } from '@/components/ui';
import { pedagogyApi } from '@/lib/api';

interface LearningPath {
  id: string;
  title: string;
  description: string;
  grade_level: string;
  duration_min: number;
  thumbnail_url?: string;
}

interface PathProgress {
  path_id: string;
  percentage: number;
  completed_contents: number;
  total_contents: number;
}

export default function TrilhasPage() {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [progress, setProgress] = useState<Record<string, PathProgress>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [pathsRes, progressRes] = await Promise.all([
          pedagogyApi.getLearningPaths(),
          pedagogyApi.getProgress(),
        ]);

        setPaths(pathsRes.data.data || []);

        const progressMap: Record<string, PathProgress> = {};
        (progressRes.data.data?.paths || []).forEach((p: PathProgress) => {
          progressMap[p.path_id] = p;
        });
        setProgress(progressMap);
      } catch (error) {
        console.error('Failed to load paths:', error);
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
        <div>
          <h1 className="text-2xl font-bold">Trilhas de Aprendizado</h1>
          <p className="text-muted-foreground">Explore os conteudos e aprenda sobre eficiencia energetica</p>
        </div>

        <div className="grid gap-6">
          {paths.map((path) => {
            const pathProgress = progress[path.id];
            const percentage = pathProgress?.percentage || 0;
            const isStarted = percentage > 0;
            const isCompleted = percentage === 100;

            return (
              <Card key={path.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  <div className="flex flex-col md:flex-row">
                    {/* Thumbnail */}
                    <div className="md:w-64 h-40 md:h-auto bg-gradient-primary flex items-center justify-center">
                      <BookOpen className="w-16 h-16 text-white opacity-80" />
                    </div>

                    {/* Content */}
                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <h2 className="text-xl font-semibold">{path.title}</h2>
                            {isCompleted && (
                              <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1">
                                <CheckCircle className="w-3 h-3" />
                                Completo
                              </span>
                            )}
                          </div>
                          <p className="text-muted-foreground mb-3">{path.description}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {Math.round(path.duration_min / 60)}h {path.duration_min % 60}min
                            </span>
                            <span className="px-2 py-0.5 bg-muted rounded">{path.grade_level}o Ano</span>
                          </div>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="flex justify-between text-sm mb-1">
                          <span className="text-muted-foreground">Progresso</span>
                          <span className="font-medium">{percentage}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2">
                          <div
                            className="bg-gradient-primary h-2 rounded-full transition-all"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        {pathProgress && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {pathProgress.completed_contents} de {pathProgress.total_contents} conteudos completos
                          </p>
                        )}
                      </div>

                      <Link href={`/aluno/trilhas/${path.id}`}>
                        <Button variant={isStarted ? 'primary' : 'gradient'}>
                          <Play className="w-4 h-4 mr-2" />
                          {isStarted ? 'Continuar' : 'Comecar'}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </DashboardLayout>
  );
}
