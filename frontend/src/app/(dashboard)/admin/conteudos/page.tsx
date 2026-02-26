'use client';

import { useEffect, useState } from 'react';
import { BookOpen, Plus, Video, FileText, Gamepad2, Activity } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { pedagogyApi } from '@/lib/api';

interface LearningPath {
  id: string;
  title: string;
  description: string;
  grade_level: string;
  duration_min: number;
  module_count?: number;
  content_count?: number;
}

interface Content {
  id: string;
  title: string;
  type: string;
  duration_min: number;
  points: number;
}

const TYPE_ICONS: Record<string, React.ElementType> = {
  video: Video,
  material: FileText,
  game: Gamepad2,
  activity: Activity,
  interactive: Gamepad2,
};

export default function ConteudosPage() {
  const [paths, setPaths] = useState<LearningPath[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPaths() {
      try {
        const response = await pedagogyApi.getLearningPaths();
        setPaths(response.data.data?.paths || []);
      } catch (error) {
        console.error('Failed to load paths:', error);
        // Mock data
        setPaths([
          { id: '1', title: 'Jornada da Eficiencia Energetica - 8o Ano', description: 'Trilha completa para 8o ano', grade_level: '8', duration_min: 240, module_count: 5, content_count: 21 },
          { id: '2', title: 'Jornada da Eficiencia Energetica - 9o Ano', description: 'Trilha avancada para 9o ano', grade_level: '9', duration_min: 280, module_count: 4, content_count: 16 },
        ]);
      } finally {
        setLoading(false);
      }
    }

    loadPaths();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Conteudos Pedagogicos</h1>
            <p className="text-muted-foreground">Gerencie trilhas de aprendizado e conteudos</p>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nova Trilha
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <BookOpen className="w-8 h-8 text-primary mx-auto mb-2" />
              <p className="text-2xl font-bold">{paths.length}</p>
              <p className="text-sm text-muted-foreground">Trilhas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <FileText className="w-8 h-8 text-accent mx-auto mb-2" />
              <p className="text-2xl font-bold">{paths.reduce((acc, p) => acc + (p.module_count || 0), 0)}</p>
              <p className="text-sm text-muted-foreground">Modulos</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Video className="w-8 h-8 text-success mx-auto mb-2" />
              <p className="text-2xl font-bold">{paths.reduce((acc, p) => acc + (p.content_count || 0), 0)}</p>
              <p className="text-sm text-muted-foreground">Conteudos</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <Activity className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <p className="text-2xl font-bold">{Math.round(paths.reduce((acc, p) => acc + p.duration_min, 0) / 60)}h</p>
              <p className="text-sm text-muted-foreground">Duracao Total</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Trilhas de Aprendizado</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="spinner spinner-lg" />
              </div>
            ) : (
              <div className="grid gap-4">
                {paths.map((path) => (
                  <div key={path.id} className="p-6 border rounded-xl hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold mb-1">{path.title}</h3>
                        <p className="text-muted-foreground">{path.description}</p>
                      </div>
                      <span className="px-3 py-1 bg-primary-100 text-primary rounded-full text-sm font-medium">
                        {path.grade_level}o Ano
                      </span>
                    </div>
                    <div className="flex items-center gap-6 text-sm">
                      <div className="flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-muted-foreground" />
                        <span>{path.module_count || 0} modulos</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-muted-foreground" />
                        <span>{path.content_count || 0} conteudos</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-muted-foreground" />
                        <span>{Math.round(path.duration_min / 60)}h {path.duration_min % 60}min</span>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t flex justify-end gap-2">
                      <Button variant="outline" size="sm">Ver Conteudos</Button>
                      <Button size="sm">Editar</Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
