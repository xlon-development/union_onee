'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Clock, CheckCircle, Play, Lock, Video, FileText, Gamepad2, ExternalLink } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, CardHeader, CardTitle, Button } from '@/components/ui';
import { pedagogyApi } from '@/lib/api';

interface Content {
  id: string;
  title: string;
  description: string;
  type: 'material' | 'video' | 'game' | 'activity' | 'external_link' | 'pdf' | 'interactive';
  duration_min: number;
  sequence: number;
  mandatory: boolean;
  points: number;
  media_url?: string;
  external_url?: string;
}

interface Module {
  id: string;
  title: string;
  description: string;
  sequence: number;
  contents: Content[];
}

interface LearningPath {
  id: string;
  title: string;
  description: string;
  grade_level: string;
  duration_min: number;
  thumbnail_url?: string;
  modules: Module[];
}

interface ContentProgress {
  content_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  score?: number;
}

const contentTypeIcons: Record<string, React.ElementType> = {
  video: Video,
  material: FileText,
  game: Gamepad2,
  activity: FileText,
  external_link: ExternalLink,
  pdf: FileText,
  interactive: Gamepad2,
};

const contentTypeLabels: Record<string, string> = {
  video: 'Video',
  material: 'Material',
  game: 'Jogo',
  activity: 'Atividade',
  external_link: 'Link Externo',
  pdf: 'PDF',
  interactive: 'Interativo',
};

export default function PathDetailPage() {
  const params = useParams();
  const router = useRouter();
  const pathId = params.id as string;

  const [path, setPath] = useState<LearningPath | null>(null);
  const [progress, setProgress] = useState<Record<string, ContentProgress>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [pathRes, progressRes] = await Promise.all([
          pedagogyApi.getLearningPath(pathId),
          pedagogyApi.getProgress(pathId),
        ]);

        setPath(pathRes.data.data);

        const progressMap: Record<string, ContentProgress> = {};
        (progressRes.data.data?.details || []).forEach((p: ContentProgress) => {
          progressMap[p.content_id] = p;
        });
        setProgress(progressMap);
      } catch (error) {
        console.error('Failed to load path:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [pathId]);

  const getContentStatus = (contentId: string) => {
    return progress[contentId]?.status || 'not_started';
  };

  const calculateModuleProgress = (module: Module) => {
    const completed = module.contents.filter(c => getContentStatus(c.id) === 'completed').length;
    return {
      completed,
      total: module.contents.length,
      percentage: module.contents.length > 0 ? Math.round((completed / module.contents.length) * 100) : 0,
    };
  };

  const getTotalProgress = () => {
    if (!path) return { completed: 0, total: 0, percentage: 0 };
    const allContents = path.modules.flatMap(m => m.contents);
    const completed = allContents.filter(c => getContentStatus(c.id) === 'completed').length;
    return {
      completed,
      total: allContents.length,
      percentage: allContents.length > 0 ? Math.round((completed / allContents.length) * 100) : 0,
    };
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

  if (!path) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-muted-foreground">Trilha nao encontrada</p>
          <Button onClick={() => router.push('/aluno/trilhas')}>Voltar</Button>
        </div>
      </DashboardLayout>
    );
  }

  const totalProgress = getTotalProgress();

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        {/* Header */}
        <div className="flex items-start gap-4">
          <button
            onClick={() => router.push('/aluno/trilhas')}
            className="p-2 hover:bg-muted rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold">{path.title}</h1>
              {totalProgress.percentage === 100 && (
                <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />
                  Completo
                </span>
              )}
            </div>
            <p className="text-muted-foreground">{path.description}</p>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {Math.round(path.duration_min / 60)}h {path.duration_min % 60}min
              </span>
              <span className="px-2 py-0.5 bg-muted rounded">{path.grade_level}o Ano</span>
              <span>{totalProgress.total} conteudos</span>
            </div>
          </div>
        </div>

        {/* Overall Progress */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium">Progresso Geral</span>
              <span className="font-semibold text-primary">{totalProgress.percentage}%</span>
            </div>
            <div className="w-full bg-muted rounded-full h-3">
              <div
                className="bg-gradient-primary h-3 rounded-full transition-all"
                style={{ width: `${totalProgress.percentage}%` }}
              />
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {totalProgress.completed} de {totalProgress.total} conteudos concluidos
            </p>
          </CardContent>
        </Card>

        {/* Modules */}
        <div className="space-y-6">
          {path.modules.map((module) => {
            const moduleProgress = calculateModuleProgress(module);
            const isModuleComplete = moduleProgress.percentage === 100;

            return (
              <Card key={module.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        isModuleComplete ? 'bg-green-100 text-green-600' : 'bg-primary/10 text-primary'
                      }`}>
                        {isModuleComplete ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : (
                          <BookOpen className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{module.title}</CardTitle>
                        {module.description && (
                          <p className="text-sm text-muted-foreground">{module.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium">{moduleProgress.percentage}%</span>
                      <p className="text-xs text-muted-foreground">
                        {moduleProgress.completed}/{moduleProgress.total}
                      </p>
                    </div>
                  </div>
                  {/* Module Progress Bar */}
                  <div className="w-full bg-muted rounded-full h-1.5 mt-3">
                    <div
                      className={`h-1.5 rounded-full transition-all ${isModuleComplete ? 'bg-green-500' : 'bg-primary'}`}
                      style={{ width: `${moduleProgress.percentage}%` }}
                    />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {module.contents.map((content, index) => {
                      const status = getContentStatus(content.id);
                      const Icon = contentTypeIcons[content.type] || FileText;
                      const isCompleted = status === 'completed';
                      const isInProgress = status === 'in_progress';

                      return (
                        <Link
                          key={content.id}
                          href={`/aluno/trilhas/${pathId}/conteudo/${content.id}`}
                          className={`flex items-center gap-4 p-4 rounded-lg border transition hover:shadow-md ${
                            isCompleted
                              ? 'border-green-200 bg-green-50'
                              : isInProgress
                              ? 'border-primary/30 bg-primary/5'
                              : 'border-border hover:border-primary/30'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                            isCompleted
                              ? 'bg-green-500 text-white'
                              : isInProgress
                              ? 'bg-primary text-white'
                              : 'bg-muted text-muted-foreground'
                          }`}>
                            {isCompleted ? (
                              <CheckCircle className="w-4 h-4" />
                            ) : (
                              index + 1
                            )}
                          </div>

                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <Icon className="w-4 h-4 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground">
                                {contentTypeLabels[content.type]}
                              </span>
                              {content.mandatory && (
                                <span className="px-1.5 py-0.5 bg-accent/10 text-accent text-xs rounded">
                                  Obrigatorio
                                </span>
                              )}
                            </div>
                            <h4 className="font-medium mt-1">{content.title}</h4>
                            {content.description && (
                              <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">
                                {content.description}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-3 text-sm text-muted-foreground">
                            {content.duration_min && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-4 h-4" />
                                {content.duration_min}min
                              </span>
                            )}
                            {content.points > 0 && (
                              <span className="px-2 py-0.5 bg-primary/10 text-primary rounded font-medium">
                                +{content.points} pts
                              </span>
                            )}
                            <Play className="w-5 h-5 text-primary" />
                          </div>
                        </Link>
                      );
                    })}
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
