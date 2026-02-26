'use client';

import { useEffect, useState } from 'react';
import { ClipboardList, Building2, Check, X, Clock } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { enrollmentApi } from '@/lib/api';

interface SchoolEnrollment {
  id: string;
  school_name: string;
  inep_code: string;
  city: string;
  teachers_count: number;
  students_count: number;
  status: 'pending' | 'approved' | 'rejected';
  requested_at: string;
}

export default function InscricoesCoordPage() {
  const [enrollments, setEnrollments] = useState<SchoolEnrollment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved'>('pending');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchEnrollments = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await enrollmentApi.getSchoolEnrollmentRequests();
      setEnrollments(response.data.data || []);
    } catch (err) {
      console.error('Error fetching school enrollments:', err);
      // Set empty array to allow page to render
      setEnrollments([]);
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
      await enrollmentApi.approveSchoolEnrollment(id);
      setEnrollments(prev => prev.map(e => e.id === id ? { ...e, status: 'approved' as const } : e));
    } catch (err) {
      console.error('Error approving school enrollment:', err);
      alert('Erro ao aprovar inscricao');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: string) => {
    try {
      setActionLoading(id);
      await enrollmentApi.rejectSchoolEnrollment(id);
      setEnrollments(prev => prev.map(e => e.id === id ? { ...e, status: 'rejected' as const } : e));
    } catch (err) {
      console.error('Error rejecting school enrollment:', err);
      alert('Erro ao rejeitar inscricao');
    } finally {
      setActionLoading(null);
    }
  };

  const filteredEnrollments = enrollments.filter(e => filter === 'all' || e.status === filter);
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
            <h1 className="text-2xl font-bold text-foreground">Inscricoes de Escolas</h1>
            <p className="text-muted-foreground">Aprove ou rejeite inscricoes de escolas na ONEE</p>
          </div>
          {pendingCount > 0 && (
            <div className="px-4 py-2 bg-accent-100 text-accent rounded-lg flex items-center gap-2">
              <Clock className="w-4 h-4" />
              <span className="font-medium">{pendingCount} pendente(s)</span>
            </div>
          )}
        </div>

        <div className="flex gap-2">
          {(['pending', 'approved', 'all'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                filter === status ? 'bg-primary text-white' : 'bg-muted text-foreground hover:bg-muted/80'
              }`}
            >
              {status === 'pending' ? 'Pendentes' : status === 'approved' ? 'Aprovadas' : 'Todas'}
            </button>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5" />
              Solicitacoes ({filteredEnrollments.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredEnrollments.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Building2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>Nenhuma inscricao encontrada</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredEnrollments.map((enrollment) => (
                  <div
                    key={enrollment.id}
                    className={`p-4 border rounded-lg ${
                      enrollment.status === 'pending' ? 'border-accent bg-accent-50' : 'border-border'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-primary" />
                          <h3 className="font-semibold text-foreground">{enrollment.school_name}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">INEP: {enrollment.inep_code} | {enrollment.city}</p>
                        <p className="text-sm text-foreground mt-2">
                          {enrollment.teachers_count} professores | {enrollment.students_count} alunos estimados
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Solicitado em: {new Date(enrollment.requested_at).toLocaleDateString('pt-BR')}
                        </p>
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
                              <Check className="w-4 h-4 mr-1" /> Aprovar
                            </Button>
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleReject(enrollment.id)}
                              disabled={actionLoading === enrollment.id}
                            >
                              <X className="w-4 h-4 mr-1" /> Rejeitar
                            </Button>
                          </>
                        ) : (
                          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                            enrollment.status === 'approved' ? 'bg-success-100 text-success' : 'bg-destructive-50 text-destructive'
                          }`}>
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
