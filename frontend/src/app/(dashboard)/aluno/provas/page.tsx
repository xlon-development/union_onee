'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, Clock, CheckCircle, Play, AlertCircle, Trophy } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { assessmentApi } from '@/lib/api';

interface Exam {
  id: string;
  title: string;
  description: string;
  exam_type: string;
  time_limit_min: number;
  question_count: number;
  total_points: number;
  available_from?: string;
  available_until?: string;
}

interface Submission {
  id: string;
  exam_id: string;
  status: string;
  score?: number;
  percentage?: number;
  passed?: boolean;
  submitted_at?: string;
}

export default function ProvasPage() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [examsRes, submissionsRes] = await Promise.all([
          assessmentApi.getAvailableExams(),
          assessmentApi.getMySubmissions(),
        ]);

        setExams(examsRes.data.data?.exams || examsRes.data.data || []);
        setSubmissions(submissionsRes.data.data?.submissions || submissionsRes.data.data || []);
      } catch (err) {
        console.error('Failed to load exams:', err);
        setError('Nao foi possivel carregar as provas');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const getSubmissionForExam = (examId: string) => {
    return submissions.find(s => s.exam_id === examId && s.status === 'graded');
  };

  const getExamTypeLabel = (type: string) => {
    const types: Record<string, { label: string; color: string }> = {
      quiz: { label: 'Quiz', color: 'bg-blue-100 text-blue-700' },
      simulado: { label: 'Simulado', color: 'bg-purple-100 text-purple-700' },
      prova_oficial: { label: 'Prova Oficial', color: 'bg-green-100 text-green-700' },
      desafio: { label: 'Desafio', color: 'bg-orange-100 text-orange-700' },
    };
    return types[type] || { label: type, color: 'bg-gray-100 text-gray-700' };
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

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">Provas e Avaliacoes</h1>
          <p className="text-muted-foreground">Realize provas e acompanhe seus resultados</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{exams.length}</p>
                  <p className="text-sm text-muted-foreground">Provas Disponiveis</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{submissions.filter(s => s.status === 'graded').length}</p>
                  <p className="text-sm text-muted-foreground">Provas Realizadas</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {submissions.filter(s => s.passed).length}
                  </p>
                  <p className="text-sm text-muted-foreground">Aprovacoes</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Exam List */}
        <Card>
          <CardHeader>
            <CardTitle>Provas Disponiveis</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {exams.map((exam) => {
                const submission = getSubmissionForExam(exam.id);
                const typeInfo = getExamTypeLabel(exam.exam_type);

                return (
                  <div key={exam.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium">{exam.title}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs ${typeInfo.color}`}>
                            {typeInfo.label}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{exam.description}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {exam.time_limit_min} min
                          </span>
                          <span>{exam.question_count} questoes</span>
                          <span>{exam.total_points} pontos</span>
                        </div>
                      </div>

                      <div className="text-right">
                        {submission ? (
                          <div className="space-y-2">
                            <div className={`text-lg font-bold ${submission.passed ? 'text-success' : 'text-destructive'}`}>
                              {submission.percentage}%
                            </div>
                            <span className={`px-2 py-1 rounded text-xs ${submission.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                              {submission.passed ? 'Aprovado' : 'Nao aprovado'}
                            </span>
                            <Link href={`/aluno/provas/${exam.id}/resultado`}>
                              <Button variant="outline" size="sm" className="mt-2">
                                Ver Resultado
                              </Button>
                            </Link>
                          </div>
                        ) : (
                          <Link href={`/aluno/provas/${exam.id}`}>
                            <Button>
                              <Play className="w-4 h-4 mr-2" />
                              Iniciar
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
