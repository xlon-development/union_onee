'use client';

import { useEffect, useState } from 'react';
import { FileText, Plus, Clock, Users, CheckCircle, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { assessmentApi } from '@/lib/api';

interface Exam {
  id: string;
  title: string;
  description: string;
  grade_level: string;
  exam_type: string;
  status: string;
  time_limit_min: number;
  question_count: number;
  total_points: number;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  draft: { label: 'Rascunho', color: 'bg-gray-100 text-gray-700', icon: AlertCircle },
  published: { label: 'Publicado', color: 'bg-blue-100 text-blue-700', icon: FileText },
  active: { label: 'Ativo', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  closed: { label: 'Encerrado', color: 'bg-red-100 text-red-700', icon: AlertCircle },
};

export default function ProvasPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadExams() {
      try {
        const response = await assessmentApi.getAvailableExams();
        setExams(response.data.data?.exams || []);
      } catch (error) {
        console.error('Failed to load exams:', error);
        // Mock data
        setExams([
          { id: '1', title: 'Simulado ONEE 2026 - 8o Ano - Fase 1', description: 'Simulado preparatorio', grade_level: '8', exam_type: 'simulado', status: 'active', time_limit_min: 120, question_count: 15, total_points: 150 },
          { id: '2', title: 'Quiz Rapido - Eficiencia Energetica', description: 'Quiz rapido', grade_level: '8', exam_type: 'quiz', status: 'active', time_limit_min: 15, question_count: 5, total_points: 50 },
          { id: '3', title: 'Prova Oficial - 1a Fase', description: 'Prova oficial da primeira fase', grade_level: '8', exam_type: 'prova_oficial', status: 'draft', time_limit_min: 120, question_count: 15, total_points: 150 },
        ]);
      } finally {
        setLoading(false);
      }
    }

    loadExams();
  }, []);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Provas e Avaliacoes</h1>
            <p className="text-muted-foreground">Gerencie provas, simulados e quizzes</p>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nova Prova
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-primary">{exams.length}</p>
              <p className="text-sm text-muted-foreground">Total de Provas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-green-600">{exams.filter(e => e.status === 'active').length}</p>
              <p className="text-sm text-muted-foreground">Ativas</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-blue-600">{exams.reduce((acc, e) => acc + e.question_count, 0)}</p>
              <p className="text-sm text-muted-foreground">Questoes</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-3xl font-bold text-amber-600">0</p>
              <p className="text-sm text-muted-foreground">Em Andamento</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Lista de Provas</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="spinner spinner-lg" />
              </div>
            ) : (
              <div className="space-y-4">
                {exams.map((exam) => {
                  const statusConfig = STATUS_CONFIG[exam.status] || STATUS_CONFIG.draft;
                  const StatusIcon = statusConfig.icon;

                  return (
                    <div key={exam.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium">{exam.title}</h3>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${statusConfig.color}`}>
                              <StatusIcon className="w-3 h-3" />
                              {statusConfig.label}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{exam.description}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {exam.time_limit_min} min
                            </span>
                            <span className="flex items-center gap-1">
                              <FileText className="w-4 h-4" />
                              {exam.question_count} questoes
                            </span>
                            <span>{exam.total_points} pontos</span>
                            <span className="px-2 py-0.5 bg-muted rounded">{exam.grade_level}o Ano</span>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          Editar
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
