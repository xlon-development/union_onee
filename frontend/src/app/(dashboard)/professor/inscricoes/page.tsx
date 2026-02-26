'use client';

import { useEffect, useState } from 'react';
import { UserPlus, Check, X, Clock, Search } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';
import { enrollmentApi } from '@/lib/api';

interface Enrollment {
  id: string;
  student_name: string;
  student_email: string;
  grade_level: string;
  requested_class: string;
  status: 'pending' | 'approved' | 'rejected';
  requested_at: string;
}

export default function InscricoesPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [search, setSearch] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await enrollmentApi.getStudentEnrollmentRequests();
      setEnrollments(response.data.data || []);
    } catch (err) {
      console.error('Error fetching enrollments:', err);
      setError('Nao foi possivel carregar as inscricoes. Por favor, tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const handleApprove = async (id: string) => {
    try {
      setActionLoading(id);
      await enrollmentApi.approveStudentEnrollment(id);
      setEnrollments(prev =>
        prev.map(e => e.id === id ? { ...e, status: 'approved' as const } : e)
      );
    } catch (err) {
      console.error('Error approving enrollment:', err);
      alert('Erro ao aprovar inscricao');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    try {
      setActionLoading(id);
      await enrollmentApi.rejectStudentEnrollment(id);
      setEnrollments(prev =>
        prev.map(e => e.id === id ? { ...e, status: 'rejected' as const } : e)
      );
    } catch (err) {
      console.error('Error rejecting enrollment:', err);
      alert('Erro ao rejeitar inscricao');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredEnrollments = enrollments.filter(e => {
    if (filter !== 'all' && e.status !== filter) return false;
    if (search && !e.student_name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const pendingCount = enrollments.filter(e => e.status === 'pending').length;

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
            onClick={fetchEnrollments}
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Inscricoes</h1>
            <p className="text-muted-foreground">Gerencie as inscricoes dos alunos nas suas turmas</p>
          </div>
          {pendingCount > 0 && (
            <div className="px-4 py-2 bg-accent-100 text-accent rounded-lg flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span className="font-medium">{pendingCount} pendente(s)</span>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilter(status)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  filter === status
                    ? 'bg-primary text-white'
                    : 'bg-muted text-foreground hover:bg-muted/80'
                }`}
              >
                {status === 'all' ? 'Todas' : status === 'pending' ? 'Pendentes' : status === 'approved' ? 'Aprovadas' : 'Rejeitadas'}
              </button>
            ))}
          </div>
        </div>

        {/* Enrollments List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="w-5 h-5" />
              Solicitacoes de Inscricao
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredEnrollments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <UserPlus className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma inscricao encontrada</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredEnrollments.map((enrollment) => (
                  <div
                    key={enrollment.id}
                    className={`p-4 border rounded-lg ${
                      enrollment.status === 'pending'
                        ? 'border-accent bg-accent-50'
                        : 'border-border'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-foreground">{enrollment.student_name}</p>
                        <p className="text-sm text-muted-foreground">{enrollment.student_email}</p>
                        <div className="flex items-center gap-4 mt-2 text-sm">
                          <span className="text-foreground">Turma: <strong>{enrollment.requested_class || enrollment.grade_level}</strong></span>
                          <span className="text-muted-foreground">
                            {new Date(enrollment.requested_at).toLocaleDateString('pt-BR')}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {enrollment.status === 'pending' ? (
                          <>
                            <Button
                              variant="success"
                              size="sm"
                              onClick={() => handleApprove(enrollment.id)}
                              disabled={actionLoading === enrollment.id}
                            >
                              <Check className="w-4 h-4 mr-1" />
                              Aprovar
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleReject(enrollment.id)}
                              disabled={actionLoading === enrollment.id}
                            >
                              <X className="w-4 h-4 mr-1" />
                              Rejeitar
                            </Button>
                          </>
                        ) : (
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              enrollment.status === 'approved'
                                ? 'bg-success-100 text-success'
                                : 'bg-destructive-50 text-destructive'
                            }`}
                          >
                            {enrollment.status === 'approved' ? 'Aprovada' : 'Rejeitada'}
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
