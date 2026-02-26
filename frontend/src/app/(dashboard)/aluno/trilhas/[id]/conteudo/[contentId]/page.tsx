'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, FileText, Video, Gamepad2, ExternalLink, Download } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardContent, Button } from '@/components/ui';
import { VideoPlayer } from '@/components/video-player';
import { pedagogyApi } from '@/lib/api';

interface Content {
  id: string;
  title: string;
  description: string;
  type: 'material' | 'video' | 'game' | 'activity' | 'external_link' | 'pdf' | 'interactive';
  content_data?: Record<string, unknown>;
  media_url?: string;
  external_url?: string;
  duration_min: number;
  sequence: number;
  mandatory: boolean;
  points: number;
  path_id: string;
  module_id?: string;
}

interface ContentProgress {
  content_id: string;
  status: 'not_started' | 'in_progress' | 'completed';
  score?: number;
}

interface AdjacentContent {
  id: string;
  title: string;
}

export default function ContentViewPage() {
  const params = useParams();
  const router = useRouter();
  const pathId = params.id as string;
  const contentId = params.contentId as string;

  const [content, setContent] = useState<Content | null>(null);
  const [progress, setProgress] = useState<ContentProgress | null>(null);
  const [adjacent, setAdjacent] = useState<{ prev?: AdjacentContent; next?: AdjacentContent }>({});
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        // Load content details
        const contentRes = await pedagogyApi.getContent(contentId);
        setContent(contentRes.data.data);

        // Load progress for the path
        const progressRes = await pedagogyApi.getProgress(pathId);
        const details = progressRes.data.data?.details || [];
        const contentProgress = details.find((p: ContentProgress) => p.content_id === contentId);
        setProgress(contentProgress || null);

        // Start content tracking if not already started
        if (!contentProgress || contentProgress.status === 'not_started') {
          await pedagogyApi.startContent(contentId);
        }

        // Load path to get adjacent contents
        const pathRes = await pedagogyApi.getLearningPath(pathId);
        if (pathRes.data.data) {
          const allContents = pathRes.data.data.modules.flatMap((m: { contents: Content[] }) => m.contents);
          const currentIndex = allContents.findIndex((c: Content) => c.id === contentId);
          if (currentIndex > 0) {
            setAdjacent(prev => ({ ...prev, prev: allContents[currentIndex - 1] }));
          }
          if (currentIndex < allContents.length - 1) {
            setAdjacent(prev => ({ ...prev, next: allContents[currentIndex + 1] }));
          }
        }
      } catch (error) {
        console.error('Failed to load content:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [contentId, pathId]);

  const handleComplete = async () => {
    if (!content) return;
    setCompleting(true);
    try {
      await pedagogyApi.completeContent(contentId);
      setProgress({ content_id: contentId, status: 'completed' });
    } catch (error) {
      console.error('Failed to complete content:', error);
    } finally {
      setCompleting(false);
    }
  };

  const handleVideoComplete = () => {
    setProgress({ content_id: contentId, status: 'completed' });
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

  if (!content) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-muted-foreground">Conteudo nao encontrado</p>
          <Button onClick={() => router.push(`/aluno/trilhas/${pathId}`)}>Voltar para Trilha</Button>
        </div>
      </DashboardLayout>
    );
  }

  const isCompleted = progress?.status === 'completed';

  const renderContent = () => {
    switch (content.type) {
      case 'video':
        return (
          <VideoPlayer
            contentId={content.id}
            src={content.media_url || '/video.mp4'}
            title={content.title}
            onComplete={handleVideoComplete}
          />
        );

      case 'pdf':
        return (
          <div className="space-y-4">
            {content.media_url ? (
              <iframe
                src={content.media_url}
                className="w-full h-[600px] rounded-lg border"
                title={content.title}
              />
            ) : (
              <div className="p-8 bg-muted rounded-lg text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">PDF nao disponivel</p>
              </div>
            )}
            {content.media_url && (
              <div className="flex justify-center">
                <a
                  href={content.media_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
                >
                  <Download className="w-4 h-4" />
                  Baixar PDF
                </a>
              </div>
            )}
          </div>
        );

      case 'external_link':
        return (
          <div className="p-8 bg-muted rounded-lg text-center">
            <ExternalLink className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h3 className="text-xl font-semibold mb-2">Link Externo</h3>
            <p className="text-muted-foreground mb-4">{content.description}</p>
            {content.external_url && (
              <a
                href={content.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
              >
                <ExternalLink className="w-5 h-5" />
                Abrir Link
              </a>
            )}
          </div>
        );

      case 'game':
      case 'interactive':
        return (
          <div className="p-8 bg-muted rounded-lg text-center">
            <Gamepad2 className="w-16 h-16 mx-auto mb-4 text-primary" />
            <h3 className="text-xl font-semibold mb-2">{content.type === 'game' ? 'Jogo Interativo' : 'Conteudo Interativo'}</h3>
            <p className="text-muted-foreground mb-4">{content.description}</p>
            {content.external_url ? (
              <a
                href={content.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
              >
                <Gamepad2 className="w-5 h-5" />
                Iniciar
              </a>
            ) : (
              <p className="text-sm text-muted-foreground">Conteudo em desenvolvimento</p>
            )}
          </div>
        );

      case 'material':
      case 'activity':
      default:
        return (
          <div className="prose max-w-none">
            {content.content_data ? (
              <div dangerouslySetInnerHTML={{ __html: content.content_data.html as string || '' }} />
            ) : (
              <div className="p-8 bg-muted rounded-lg text-center">
                <FileText className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-xl font-semibold mb-2">{content.title}</h3>
                <p className="text-muted-foreground">{content.description}</p>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <button
              onClick={() => router.push(`/aluno/trilhas/${pathId}`)}
              className="p-2 hover:bg-muted rounded-lg transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-2xl font-bold">{content.title}</h1>
                {isCompleted && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    Concluido
                  </span>
                )}
              </div>
              <p className="text-muted-foreground">{content.description}</p>
              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                {content.duration_min && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    {content.duration_min} minutos
                  </span>
                )}
                {content.points > 0 && (
                  <span className="px-2 py-0.5 bg-primary/10 text-primary rounded font-medium">
                    +{content.points} pontos
                  </span>
                )}
                {content.mandatory && (
                  <span className="px-2 py-0.5 bg-accent/10 text-accent rounded">
                    Obrigatorio
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <Card>
          <CardContent className="pt-6">
            {renderContent()}
          </CardContent>
        </Card>

        {/* Complete Button (for non-video content) */}
        {content.type !== 'video' && !isCompleted && (
          <div className="flex justify-center">
            <Button
              variant="gradient"
              size="lg"
              onClick={handleComplete}
              disabled={completing}
            >
              {completing ? (
                <>
                  <div className="spinner spinner-sm mr-2" />
                  Salvando...
                </>
              ) : (
                <>
                  <CheckCircle className="w-5 h-5 mr-2" />
                  Marcar como Concluido
                </>
              )}
            </Button>
          </div>
        )}

        {/* Navigation */}
        <div className="flex items-center justify-between pt-4 border-t">
          <div>
            {adjacent.prev && (
              <button
                onClick={() => router.push(`/aluno/trilhas/${pathId}/conteudo/${adjacent.prev!.id}`)}
                className="flex items-center gap-2 px-4 py-2 hover:bg-muted rounded-lg transition"
              >
                <ArrowLeft className="w-4 h-4" />
                <div className="text-left">
                  <span className="text-xs text-muted-foreground block">Anterior</span>
                  <span className="text-sm font-medium">{adjacent.prev.title}</span>
                </div>
              </button>
            )}
          </div>

          <div>
            {adjacent.next && (
              <button
                onClick={() => router.push(`/aluno/trilhas/${pathId}/conteudo/${adjacent.next!.id}`)}
                className="flex items-center gap-2 px-4 py-2 hover:bg-muted rounded-lg transition"
              >
                <div className="text-right">
                  <span className="text-xs text-muted-foreground block">Proximo</span>
                  <span className="text-sm font-medium">{adjacent.next.title}</span>
                </div>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
