'use client';

import { useEffect, useState } from 'react';
import { MapPin, Building2, Search, Eye, Users } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';
import Link from 'next/link';
import { enrollmentApi } from '@/lib/api';

interface Municipality {
  id: string;
  name: string;
  state_code: string;
  total_schools?: number;
  total_students?: number;
  avg_progress?: number;
  energy_reduction?: number;
}

export default function MunicipiosPage() {
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadData() {
      try {
        const response = await enrollmentApi.getDistributorMunicipalities();
        setMunicipalities(response.data.data || []);
      } catch (err) {
        console.error('Error loading municipalities:', err);
        setError('Nao foi possivel carregar os municipios');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredMunicipalities = municipalities.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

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
          <h1 className="text-2xl font-bold text-foreground">Municipios</h1>
          <p className="text-muted-foreground">Municipios atendidos pela distribuidora</p>
        </div>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar municipio..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Municipios ({filteredMunicipalities.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredMunicipalities.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhum municipio encontrado</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredMunicipalities.map((municipality) => (
                  <div key={municipality.id} className="p-4 border border-border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="font-semibold text-foreground">{municipality.name}</h3>
                          <span className="px-2 py-0.5 bg-muted text-muted-foreground rounded text-xs">
                            {municipality.state_code}
                          </span>
                        </div>
                        <div className="flex items-center gap-6 text-sm text-foreground">
                          <span className="flex items-center gap-1">
                            <Building2 className="w-4 h-4" />
                            {municipality.total_schools || 0} escolas
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="w-4 h-4" />
                            {(municipality.total_students || 0).toLocaleString()} alunos
                          </span>
                          {municipality.energy_reduction && (
                            <span className="text-success">
                              -{municipality.energy_reduction}% consumo
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">{municipality.avg_progress || 0}%</p>
                          <p className="text-xs text-muted-foreground">progresso</p>
                        </div>
                        <Link href={`/distribuidora/municipios/${municipality.id}`}>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            Detalhes
                          </Button>
                        </Link>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="w-full bg-muted rounded-full h-2">
                        <div className="bg-gradient-primary h-2 rounded-full" style={{ width: `${municipality.avg_progress || 0}%` }} />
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
