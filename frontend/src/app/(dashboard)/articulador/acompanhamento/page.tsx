'use client';

import { useEffect, useState } from 'react';
import { UserCheck, Calendar, Plus, CheckCircle, Clock } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { analyticsApi } from '@/lib/api';

interface Activity {
  id: string;
  type: string;
  title: string;
  school_name?: string;
  date: string;
  status: string;
  notes?: string;
}

export default function AcompanhamentoPage() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pendente' | 'concluida'>('all');

  useEffect(() => {
    async function loadData() {
      try {
        const response = await analyticsApi.getArticulatorActivities();
        setActivities(response.data.data?.activities || []);
      } catch (err) {
        console.error('Error loading activities:', err);
        setError('Nao foi possivel carregar as atividades');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const filteredActivities = activities.filter(a => filter === 'all' || a.status === filter);

  const getTypeStyle = (type: string) => {
    switch (type) {
      case 'visita': return 'bg-primary-100 text-primary';
      case 'reuniao': return 'bg-secondary-100 text-secondary';
      case 'evento': return 'bg-purple-100 text-purple-600';
      case 'suporte': return 'bg-accent-100 text-accent';
      default: return 'bg-muted text-muted-foreground';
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Acompanhamento</h1>
            <p className="text-muted-foreground">Gerencie visitas e atividades</p>
          </div>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nova Atividade
          </Button>
        </div>

        <div className="flex gap-2">
          {(['all', 'pendente', 'concluida'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === status ? 'bg-primary text-white' : 'bg-muted text-foreground hover:bg-muted/80'
              }`}
            >
              {status === 'all' ? 'Todas' : status === 'pendente' ? 'Pendentes' : 'Concluidas'}
            </button>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="w-5 h-5" />
              Atividades ({filteredActivities.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredActivities.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <UserCheck className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma atividade encontrada</p>
                <p className="text-sm mt-1">Clique em "Nova Atividade" para adicionar</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className={`p-4 border rounded-lg ${
                      activity.status === 'pendente' ? 'border-accent' : 'border-border'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-semibold text-foreground">{activity.title}</h3>
                          <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getTypeStyle(activity.type)}`}>
                            {activity.type}
                          </span>
                        </div>
                        {activity.school_name && (
                          <p className="text-sm text-muted-foreground">{activity.school_name}</p>
                        )}
                        <p className="text-sm text-foreground flex items-center gap-1 mt-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(activity.date).toLocaleDateString('pt-BR')}
                        </p>
                        {activity.notes && (
                          <p className="text-sm text-muted-foreground mt-2 italic">"{activity.notes}"</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {activity.status === 'pendente' ? (
                          <span className="flex items-center gap-1 px-3 py-1 bg-accent-100 text-accent rounded-full text-sm">
                            <Clock className="w-3 h-3" /> Pendente
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 px-3 py-1 bg-success-100 text-success rounded-full text-sm">
                            <CheckCircle className="w-3 h-3" /> Concluida
                          </span>
                        )}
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
