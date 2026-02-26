'use client';

import { useEffect, useState } from 'react';
import { Building2, Users, GraduationCap, TrendingUp, ClipboardList, Award, MapPin } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { useAuthStore } from '@/lib/store';
import { enrollmentApi, analyticsApi } from '@/lib/api';

interface CoordinatorProfile {
  coordinator: {
    id: string;
    user_id: string;
    municipality_id: string;
  };
  municipality: {
    id: string;
    name: string;
    state_code: string;
  };
  school_count: number;
  teacher_count: number;
  student_count: number;
}

interface School {
  id: string;
  name: string;
  city: string;
  state_code: string;
}

interface Teacher {
  id: string;
  user_name: string;
  user_email: string;
  school_name: string;
  subject?: string;
}

interface RankingStudent {
  position: number;
  student_name: string;
  school_name: string;
  state_code: string;
  total_score: number;
}

export default function CoordenadorPage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<CoordinatorProfile | null>(null);
  const [schools, setSchools] = useState<School[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [ranking, setRanking] = useState<RankingStudent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Load data individually to handle partial failures
        try {
          const profileRes = await enrollmentApi.getCoordinatorProfile();
          setProfile(profileRes.data.data);
        } catch (err) {
          console.error('Error loading profile:', err);
        }

        try {
          const schoolsRes = await enrollmentApi.getCoordinatorSchools({ limit: 10 });
          setSchools(schoolsRes.data.data || []);
        } catch (err) {
          console.error('Error loading schools:', err);
        }

        try {
          const teachersRes = await enrollmentApi.getCoordinatorTeachers();
          setTeachers(teachersRes.data.data || []);
        } catch (err) {
          console.error('Error loading teachers:', err);
        }

        try {
          const rankingRes = await analyticsApi.getStudentRanking({ limit: 5 });
          setRanking(rankingRes.data.data || []);
        } catch (err) {
          console.error('Error loading ranking:', err);
        }
      } catch (err) {
        console.error('Error fetching coordinator data:', err);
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

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Ola, {user?.full_name?.split(' ')[0]}!</h1>
          <p className="text-muted-foreground">
            Coordenacao de {profile?.municipality.name} - {profile?.municipality.state_code} - ONEE 2026
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{profile?.school_count || 0}</p>
                  <p className="text-sm text-muted-foreground">Escolas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{profile?.teacher_count || 0}</p>
                  <p className="text-sm text-muted-foreground">Professores</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-success" />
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
                <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{profile?.municipality.state_code}</p>
                  <p className="text-sm text-muted-foreground">Estado</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Escolas do Municipio
              </CardTitle>
            </CardHeader>
            <CardContent>
              {schools.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Nenhuma escola cadastrada ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {schools.slice(0, 5).map((escola) => (
                    <div key={escola.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{escola.name}</p>
                        <p className="text-sm text-muted-foreground">{escola.city}</p>
                      </div>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                        {escola.state_code}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Professores
              </CardTitle>
            </CardHeader>
            <CardContent>
              {teachers.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Nenhum professor cadastrado ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {teachers.slice(0, 5).map((teacher) => (
                    <div key={teacher.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{teacher.user_name}</p>
                        <p className="text-sm text-muted-foreground">{teacher.school_name}</p>
                      </div>
                      {teacher.subject && (
                        <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                          {teacher.subject}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5" />
              Ranking Regional
            </CardTitle>
          </CardHeader>
          <CardContent>
            {ranking.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">
                Nenhum aluno no ranking ainda.
              </p>
            ) : (
              <div className="space-y-3">
                {ranking.map((aluno, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-sm font-bold text-primary">
                        {aluno.position}
                      </div>
                      <div>
                        <p className="font-medium text-foreground">{aluno.student_name}</p>
                        <p className="text-sm text-muted-foreground">{aluno.school_name}</p>
                      </div>
                    </div>
                    <p className="font-bold text-primary">{aluno.total_score} pts</p>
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
