'use client';

import { useEffect, useState } from 'react';
import { Building2, Users, TrendingUp, UserCheck, GraduationCap, MapPin } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { useAuthStore } from '@/lib/store';
import { enrollmentApi } from '@/lib/api';

interface ArticulatorProfile {
  articulator: {
    id: string;
    user_id: string;
    distributor_id: string;
  };
  distributor: {
    id: string;
    name: string;
  };
  municipality_count: number;
  school_count: number;
  student_count: number;
}

interface School {
  id: string;
  name: string;
  city: string;
  state_code: string;
}

export default function ArticuladorPage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<ArticulatorProfile | null>(null);
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [profileRes, schoolsRes] = await Promise.all([
          enrollmentApi.getArticulatorProfile(),
          enrollmentApi.getArticulatorSchools({ limit: 10 }),
        ]);

        setProfile(profileRes.data.data);
        setSchools(schoolsRes.data.data || []);
      } catch (err) {
        console.error('Error fetching articulator data:', err);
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
            Articulador {profile?.distributor.name} - ONEE 2026
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{profile?.municipality_count || 0}</p>
                  <p className="text-sm text-muted-foreground">Municipios</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-secondary" />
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
                  <UserCheck className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{schools.length}</p>
                  <p className="text-sm text-muted-foreground">Escolas Ativas</p>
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
                Escolas Acompanhadas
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
                <UserCheck className="w-5 h-5" />
                Proximas Atividades
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 text-center py-4">
                <p className="text-muted-foreground">
                  Funcionalidade de agenda em desenvolvimento.
                </p>
                <p className="text-sm text-muted-foreground">
                  Em breve voce podera agendar visitas e reunioes aqui.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
