'use client';

import { useEffect, useState } from 'react';
import { Users, GraduationCap, TrendingUp, Clock, BookOpen, Award } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { useAuthStore } from '@/lib/store';
import { enrollmentApi } from '@/lib/api';

interface TeacherProfile {
  teacher: {
    id: string;
    school_id: string;
    subject?: string;
  };
  school: {
    id: string;
    name: string;
    city: string;
    state_code: string;
  };
  student_count: number;
  classes: string[];
}

interface TeacherClass {
  class_name: string;
  grade_level: string;
  student_count: number;
  avg_progress: number;
}

interface Student {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  class_name: string;
  grade_level: string;
  score: number;
}

export default function ProfessorPage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<TeacherProfile | null>(null);
  const [classes, setClasses] = useState<TeacherClass[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [profileRes, classesRes, studentsRes] = await Promise.all([
          enrollmentApi.getTeacherProfile(),
          enrollmentApi.getTeacherClasses(),
          enrollmentApi.getTeacherStudents(),
        ]);

        setProfile(profileRes.data.data);
        setClasses(classesRes.data.data || []);
        setStudents(studentsRes.data.data || []);
      } catch (err) {
        console.error('Error fetching teacher data:', err);
        setError('Nao foi possivel carregar os dados. Por favor, tente novamente.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-muted-foreground">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg"
          >
            Tentar Novamente
          </button>
        </div>
      </DashboardLayout>
    );
  }

  // Sort students by score for top students
  const topStudents = [...students]
    .sort((a, b) => (b.score || 0) - (a.score || 0))
    .slice(0, 4);

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ola, {user?.full_name?.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">
            {profile?.school.name} - Acompanhe o progresso das suas turmas na ONEE 2026
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{profile?.student_count || 0}</p>
                  <p className="text-sm text-muted-foreground">Alunos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{classes.length}</p>
                  <p className="text-sm text-muted-foreground">Turmas Ativas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">
                    {classes.length > 0
                      ? Math.round(classes.reduce((acc, c) => acc + c.avg_progress, 0) / classes.length)
                      : 0}%
                  </p>
                  <p className="text-sm text-muted-foreground">Progresso Medio</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                  <Clock className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{profile?.school.city}</p>
                  <p className="text-sm text-muted-foreground">{profile?.school.state_code}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Turmas
              </CardTitle>
            </CardHeader>
            <CardContent>
              {classes.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Nenhuma turma cadastrada ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {classes.map((turma, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">
                          {turma.grade_level} - {turma.class_name}
                        </p>
                        <p className="text-sm text-muted-foreground">{turma.student_count} alunos</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">{Math.round(turma.avg_progress)}%</p>
                        <p className="text-xs text-muted-foreground">progresso</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Alunos Destaque
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topStudents.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Nenhum aluno cadastrado ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {topStudents.map((aluno, index) => (
                    <div key={aluno.id || index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{aluno.user_name}</p>
                          <p className="text-sm text-muted-foreground">
                            {aluno.grade_level} - {aluno.class_name || 'Sem turma'}
                          </p>
                        </div>
                      </div>
                      <p className="font-bold text-primary">{aluno.score || 0} pts</p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
