'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Trophy, FileText, TrendingUp, Clock, CheckCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { useAuthStore } from '@/lib/store';
import { pedagogyApi, assessmentApi, enrollmentApi } from '@/lib/api';

interface PathProgress {
  path_id: string;
  path_title: string;
  percentage: number;
  total_contents: number;
  completed_contents: number;
}

interface Exam {
  id: string;
  title: string;
  exam_type: string;
  time_limit_min: number | null;
  question_count: number;
}

interface Submission {
  id: string;
  exam_id: string;
  exam_title: string;
  percentage: number;
  passed: boolean;
  submitted_at: string;
}

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const [progress, setProgress] = useState<PathProgress[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [progressRes, examsRes, submissionsRes] = await Promise.all([
          pedagogyApi.getProgress(),
          assessmentApi.getAvailableExams(),
          assessmentApi.getMySubmissions(),
        ]);

        setProgress(progressRes.data.data?.paths || []);
        setExams(examsRes.data.data || []);
        setSubmissions(submissionsRes.data.data || []);
      } catch (error) {
        console.error('Failed to load dashboard data:', error);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const overallProgress = progress.length > 0
    ? Math.round(progress.reduce((acc, p) => acc + p.percentage, 0) / progress.length)
    : 0;

  const completedExams = submissions.filter(s => s.passed).length;
  const avgScore = submissions.length > 0
    ? Math.round(submissions.reduce((acc, s) => acc + s.percentage, 0) / submissions.length)
    : 0;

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
        {/* Welcome */}
        <div>
          <h1 className="text-2xl font-bold mb-2">
            Ola, {user?.full_name?.split(' ')[0]}!
          </h1>
          <p className="text-muted-foreground">
            Continue sua jornada de aprendizado sobre eficiencia energetica.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="hover:shadow-databox transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{overallProgress}%</p>
                  <p className="text-sm text-muted-foreground">Progresso Geral</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-databox transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{progress.length}</p>
                  <p className="text-sm text-muted-foreground">Trilhas Disponiveis</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-databox transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{completedExams}</p>
                  <p className="text-sm text-muted-foreground">Provas Concluidas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-databox transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Trophy className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{avgScore}%</p>
                  <p className="text-sm text-muted-foreground">Media de Notas</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Learning Paths */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Trilhas de Aprendizado</CardTitle>
              <Link href="/aluno/trilhas" className="text-sm text-primary hover:underline">
                Ver todas
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {progress.slice(0, 3).map((path) => (
                  <Link
                    key={path.path_id}
                    href={`/aluno/trilhas/${path.path_id}`}
                    className="block p-4 rounded-lg border border-border hover:border-primary hover:bg-primary-50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{path.path_title}</h4>
                      <span className="text-sm text-muted-foreground">
                        {path.completed_contents}/{path.total_contents}
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className="bg-gradient-primary h-2 rounded-full transition-all"
                        style={{ width: `${path.percentage}%` }}
                      />
                    </div>
                  </Link>
                ))}

                {progress.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma trilha disponivel ainda.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Available Exams */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Provas Disponiveis</CardTitle>
              <Link href="/aluno/provas" className="text-sm text-primary hover:underline">
                Ver todas
              </Link>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {exams.slice(0, 3).map((exam) => (
                  <Link
                    key={exam.id}
                    href={`/aluno/provas/${exam.id}`}
                    className="flex items-center justify-between p-4 rounded-lg border border-border hover:border-primary hover:bg-primary-50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-accent-100 rounded-lg flex items-center justify-center">
                        <FileText className="w-5 h-5 text-accent" />
                      </div>
                      <div>
                        <h4 className="font-medium">{exam.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {exam.question_count} questoes
                        </p>
                      </div>
                    </div>
                    {exam.time_limit_min && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Clock className="w-4 h-4" />
                        {exam.time_limit_min}min
                      </div>
                    )}
                  </Link>
                ))}

                {exams.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma prova disponivel no momento.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Results */}
        {submissions.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Resultados Recentes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Prova</th>
                      <th>Nota</th>
                      <th>Status</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.slice(0, 5).map((sub) => (
                      <tr key={sub.id}>
                        <td>{sub.exam_title}</td>
                        <td>
                          <span className="font-medium">{Number(sub.percentage)?.toFixed(1)}%</span>
                        </td>
                        <td>
                          <span
                            className={`badge ${sub.passed ? 'badge-success' : 'badge-destructive'}`}
                          >
                            {sub.passed ? 'Aprovado' : 'Reprovado'}
                          </span>
                        </td>
                        <td className="text-muted-foreground">
                          {new Date(sub.submitted_at).toLocaleDateString('pt-BR')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
