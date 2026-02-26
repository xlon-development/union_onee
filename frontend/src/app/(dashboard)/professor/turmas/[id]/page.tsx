'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Users, TrendingUp, CheckCircle, AlertCircle } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { enrollmentApi } from '@/lib/api';

interface Student {
  id: string;
  user_id: string;
  full_name: string;
  email: string;
  progress: number;
  score: number;
  status: string;
  last_activity: string | null;
  completed_contents: number;
  total_contents: number;
}

interface ClassDetails {
  class_name: string;
  grade_level: string;
  school_id: string;
  school_name: string;
  student_count: number;
  active_students: number;
  at_risk_students: number;
  inactive_students: number;
  avg_progress: number;
  avg_score: number;
}

export default function TurmaDetailPage() {
  const params = useParams();
  const router = useRouter();
  const classId = params.id as string;

  const [classDetails, setClassDetails] = useState<ClassDetails | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive' | 'at_risk'>('all');

  useEffect(() => {
    async function loadData() {
      try {
        const [detailsRes, studentsRes] = await Promise.all([
          enrollmentApi.getTeacherClassDetails(classId),
          enrollmentApi.getTeacherClassStudents(classId),
        ]);

        setClassDetails(detailsRes.data.data);
        setStudents(studentsRes.data.data || []);
      } catch (err) {
        console.error('Error loading class data:', err);
        setError('Nao foi possivel carregar os dados da turma');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [classId]);

  const getStudentStatus = (student: Student): 'active' | 'inactive' | 'at_risk' => {
    if (student.status === 'dropped' || student.status === 'completed') {
      return 'inactive';
    }
    if (student.progress < 30) {
      return 'at_risk';
    }
    return 'active';
  };

  const filteredStudents = students.filter(s => {
    if (filter === 'all') return true;
    return getStudentStatus(s) === filter;
  });

  const getStatusBadge = (status: 'active' | 'inactive' | 'at_risk') => {
    switch (status) {
      case 'active':
        return <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">Ativo</span>;
      case 'inactive':
        return <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">Inativo</span>;
      case 'at_risk':
        return <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">Em Risco</span>;
    }
  };

  const activeCount = students.filter(s => getStudentStatus(s) === 'active').length;
  const atRiskCount = students.filter(s => getStudentStatus(s) === 'at_risk').length;
  const inactiveCount = students.filter(s => getStudentStatus(s) === 'inactive').length;

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="spinner spinner-lg" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !classDetails) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-muted-foreground">{error || 'Turma nao encontrada'}</p>
          <Button onClick={() => router.push('/professor/turmas')}>Voltar</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        {/* Header */}
        <div className="flex items-start gap-4">
          <button
            onClick={() => router.push('/professor/turmas')}
            className="p-2 hover:bg-muted rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl font-bold">{classDetails.class_name}</h1>
              <span className="px-2 py-1 bg-primary-100 text-primary rounded-full text-sm font-medium">
                {classDetails.grade_level}o Ano
              </span>
            </div>
            <p className="text-muted-foreground">{classDetails.school_name}</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-xl font-bold">{students.length}</p>
                  <p className="text-xs text-muted-foreground">Total Alunos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-xl font-bold">{activeCount}</p>
                  <p className="text-xs text-muted-foreground">Ativos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-xl font-bold">{atRiskCount}</p>
                  <p className="text-xs text-muted-foreground">Em Risco</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="text-xl font-bold">{classDetails.avg_progress}%</p>
                  <p className="text-xs text-muted-foreground">Progresso Medio</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2">
          {(['all', 'active', 'at_risk', 'inactive'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === status ? 'bg-primary text-white' : 'bg-muted text-foreground hover:bg-muted/80'
              }`}
            >
              {status === 'all' ? 'Todos' : status === 'active' ? 'Ativos' : status === 'at_risk' ? 'Em Risco' : 'Inativos'}
              <span className="ml-2 px-1.5 py-0.5 bg-white/20 rounded text-xs">
                {status === 'all' ? students.length :
                  status === 'active' ? activeCount :
                  status === 'at_risk' ? atRiskCount : inactiveCount}
              </span>
            </button>
          ))}
        </div>

        {/* Students List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Alunos ({filteredStudents.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">Aluno</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Status</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Progresso</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Pontuacao</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Conteudos</th>
                    <th className="text-center py-3 px-4 font-medium text-muted-foreground">Ultima Atividade</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((student) => (
                    <tr key={student.id} className="border-b border-border hover:bg-muted/50 transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-medium">{student.full_name}</p>
                          <p className="text-sm text-muted-foreground">{student.email}</p>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        {getStatusBadge(getStudentStatus(student))}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 bg-muted rounded-full h-2 min-w-[80px]">
                            <div
                              className={`h-2 rounded-full transition-all ${
                                student.progress >= 70 ? 'bg-green-500' :
                                student.progress >= 40 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${student.progress}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium w-12 text-right">{student.progress}%</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="font-bold text-primary">{student.score}</span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-sm">
                          {student.completed_contents}/{student.total_contents}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span className="text-sm text-muted-foreground">
                          {student.last_activity
                            ? new Date(student.last_activity).toLocaleDateString('pt-BR')
                            : 'Nunca'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {filteredStudents.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhum aluno encontrado com este filtro</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
