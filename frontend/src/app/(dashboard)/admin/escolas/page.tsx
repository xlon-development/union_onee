'use client';

import { useEffect, useState } from 'react';
import { School, Search, Plus, MapPin, Users } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';
import { enrollmentApi } from '@/lib/api';

interface SchoolData {
  id: string;
  name: string;
  city: string;
  state_code: string;
  type: string;
  inep_code?: string;
  student_count?: number;
  teacher_count?: number;
}

export default function EscolasPage() {
  const [schools, setSchools] = useState<SchoolData[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    async function loadSchools() {
      try {
        const response = await enrollmentApi.getSchools({ limit: 50 });
        setSchools(response.data.data?.schools || []);
      } catch (error) {
        console.error('Failed to load schools:', error);
        // Mock data
        setSchools([
          { id: '1', name: 'E.E. Prof. Alberto Santos Dumont', city: 'Sao Paulo', state_code: 'SP', type: 'public', inep_code: '35000001', student_count: 45, teacher_count: 3 },
          { id: '2', name: 'E.E. Dom Pedro II', city: 'Sao Paulo', state_code: 'SP', type: 'public', inep_code: '35000002', student_count: 38, teacher_count: 2 },
          { id: '3', name: 'E.E. Monteiro Lobato', city: 'Campinas', state_code: 'SP', type: 'public', inep_code: '35000003', student_count: 52, teacher_count: 4 },
          { id: '4', name: 'E.E. Governador Milton Campos', city: 'Belo Horizonte', state_code: 'MG', type: 'public', inep_code: '31000001', student_count: 61, teacher_count: 5 },
          { id: '5', name: 'C.E. Pedro Alvares Cabral', city: 'Rio de Janeiro', state_code: 'RJ', type: 'public', inep_code: '33000001', student_count: 29, teacher_count: 2 },
        ]);
      } finally {
        setLoading(false);
      }
    }

    loadSchools();
  }, []);

  const filteredSchools = schools.filter(school =>
    school.name.toLowerCase().includes(search.toLowerCase()) ||
    school.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Escolas</h1>
            <p className="text-muted-foreground">Gerencie as escolas participantes</p>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nova Escola
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <School className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{schools.length}</p>
                  <p className="text-sm text-muted-foreground">Total de Escolas</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-accent-100 rounded-xl flex items-center justify-center">
                  <Users className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{schools.reduce((acc, s) => acc + (s.student_count || 0), 0)}</p>
                  <p className="text-sm text-muted-foreground">Total de Alunos</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{new Set(schools.map(s => s.state_code)).size}</p>
                  <p className="text-sm text-muted-foreground">Estados</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Lista de Escolas</CardTitle>
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar escola..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-12">
                <div className="spinner spinner-lg" />
              </div>
            ) : (
              <div className="grid gap-4">
                {filteredSchools.map((school) => (
                  <div key={school.id} className="p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium">{school.name}</h3>
                        <p className="text-sm text-muted-foreground flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {school.city}, {school.state_code}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 text-sm">
                        <div className="text-center">
                          <p className="font-medium">{school.student_count || 0}</p>
                          <p className="text-muted-foreground">Alunos</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">{school.teacher_count || 0}</p>
                          <p className="text-muted-foreground">Professores</p>
                        </div>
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
