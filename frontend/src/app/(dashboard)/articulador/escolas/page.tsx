'use client';

import { useEffect, useState } from 'react';
import { Building2, Search, Eye, MapPin } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';
import Link from 'next/link';
import { enrollmentApi } from '@/lib/api';

interface School {
  id: string;
  name: string;
  city: string;
  state_code: string;
  address?: string;
  status?: string;
  last_visit?: string;
  avg_progress?: number;
}

export default function EscolasArticuladorPage() {
  const [schools, setSchools] = useState<School[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const response = await enrollmentApi.getArticulatorSchools({ limit: 100 });
        setSchools(response.data.data || []);
      } catch (err) {
        console.error('Error loading schools:', err);
        setError('Nao foi possivel carregar as escolas');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredSchools = schools.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.city.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusStyle = (status: string | undefined) => {
    switch (status) {
      case 'em_dia': return 'bg-success-100 text-success';
      case 'atencao': return 'bg-accent-100 text-accent';
      case 'critico': return 'bg-destructive-50 text-destructive';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusLabel = (status: string | undefined) => {
    switch (status) {
      case 'em_dia': return 'Em dia';
      case 'atencao': return 'Atencao';
      case 'critico': return 'Critico';
      default: return 'Pendente';
    }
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

  if (error) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
          <p className="text-muted-foreground">{error}</p>
          <Button onClick={() => window.location.reload()}>Tentar Novamente</Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Escolas</h1>
          <p className="text-muted-foreground">Escolas sob sua articulacao</p>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar escola ou cidade..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5" />
              Escolas ({filteredSchools.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredSchools.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma escola encontrada</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredSchools.map((school) => (
                  <div key={school.id} className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">{school.name}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusStyle(school.status)}`}>
                            {getStatusLabel(school.status)}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" /> {school.address || school.city} - {school.state_code}
                        </p>
                        {school.last_visit && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Ultima visita: {new Date(school.last_visit).toLocaleDateString('pt-BR')}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">{school.avg_progress || 0}%</p>
                          <p className="text-xs text-muted-foreground">progresso</p>
                        </div>
                        <Link href={`/articulador/escolas/${school.id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            Detalhes
                          </Button>
                        </Link>
                      </div>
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
