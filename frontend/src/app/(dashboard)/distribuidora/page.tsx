'use client';

import { useEffect, useState } from 'react';
import { Building2, Zap, Users, TrendingUp, MapPin, GraduationCap } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { useAuthStore } from '@/lib/store';
import { enrollmentApi } from '@/lib/api';

interface DistributorProfile {
  distributor: {
    id: string;
    name: string;
    cnpj: string;
    state_code: string;
  };
  municipality_count: number;
  school_count: number;
  student_count: number;
}

interface Municipality {
  id: string;
  name: string;
  state_code: string;
  school_count: number;
  student_count: number;
}

interface School {
  id: string;
  name: string;
  city: string;
  state_code: string;
  municipality_name: string;
}

export default function DistribuidoraPage() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<DistributorProfile | null>(null);
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [profileRes, municipalitiesRes, schoolsRes] = await Promise.all([
          enrollmentApi.getDistributorAdminProfile(),
          enrollmentApi.getDistributorMunicipalities(),
          enrollmentApi.getDistributorSchools({ limit: 10 }),
        ]);

        setProfile(profileRes.data.data);
        setMunicipalities(municipalitiesRes.data.data || []);
        setSchools(schoolsRes.data.data || []);
      } catch (err) {
        console.error('Error fetching distributor data:', err);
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
          <h1 className="text-2xl font-bold text-foreground">
            {profile?.distributor.name || 'Painel da Distribuidora'}
          </h1>
          <p className="text-muted-foreground">Bem-vindo, {user?.full_name} - ONEE 2026</p>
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
                  <p className="text-2xl font-bold text-foreground">{(profile?.student_count || 0).toLocaleString()}</p>
                  <p className="text-sm text-muted-foreground">Alunos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Zap className="w-6 h-6 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold text-foreground">{profile?.distributor.state_code}</p>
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
                <MapPin className="w-5 h-5" />
                Municipios
              </CardTitle>
            </CardHeader>
            <CardContent>
              {municipalities.length === 0 ? (
                <p className="text-muted-foreground text-center py-4">
                  Nenhum municipio cadastrado ainda.
                </p>
              ) : (
                <div className="space-y-3">
                  {municipalities.slice(0, 5).map((municipio) => (
                    <div key={municipio.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{municipio.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {municipio.school_count} escolas | {municipio.student_count.toLocaleString()} alunos
                        </p>
                      </div>
                      <span className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                        {municipio.state_code}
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
                <Building2 className="w-5 h-5" />
                Escolas Recentes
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
                        <p className="text-sm text-muted-foreground">
                          {escola.municipality_name || escola.city}
                        </p>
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
        </div>
      </div>
    </DashboardLayout>
  );
}
