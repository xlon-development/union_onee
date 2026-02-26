'use client';

import { useEffect, useState } from 'react';
import { Trophy, Medal, Award, TrendingUp, Users, School } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';
import { analyticsApi } from '@/lib/api';

interface RankingStudent {
  rank: number;
  user_id: string;
  full_name: string;
  school_name: string;
  state_code: string;
  total_score: number;
  exams_completed: number;
}

interface RankingSchool {
  rank: number;
  school_id: string;
  school_name: string;
  state_code: string;
  total_students: number;
  avg_score: number;
}

export default function RankingPage() {
  const [students, setStudents] = useState<RankingStudent[]>([]);
  const [schools, setSchools] = useState<RankingSchool[]>([]);
  const [activeTab, setActiveTab] = useState<'students' | 'schools'>('students');
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadRankings() {
      try {
        // Load student ranking (available for all)
        const studentsRes = await analyticsApi.getStudentRanking({ limit: 20 });
        const studentsData = (studentsRes.data.data || []).map((s: Record<string, unknown>, i: number) => ({
          ...s,
          rank: s.position || i + 1,
          full_name: s.student_name,
        }));
        setStudents(studentsData);

        // Try to load school ranking (may fail for students - that's ok)
        try {
          const schoolsRes = await analyticsApi.getSchoolRanking({ limit: 20 });
          const schoolsData = (schoolsRes.data.data || []).map((s: Record<string, unknown>, i: number) => ({
            ...s,
            rank: s.position || i + 1,
          }));
          setSchools(schoolsData);
        } catch {
          // School ranking not available for students - hide the tab
          console.log('School ranking not available for this user role');
        }
      } catch (err) {
        console.error('Failed to load rankings:', err);
        setError('Nao foi possivel carregar os rankings');
      } finally {
        setLoading(false);
      }
    }

    loadRankings();
  }, []);

  const getMedalIcon = (rank: number) => {
    if (rank === 1) return <Medal className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Medal className="w-6 h-6 text-amber-600" />;
    return <span className="w-6 h-6 flex items-center justify-center font-bold text-muted-foreground">{rank}</span>;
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
            <h1 className="text-2xl font-bold">Ranking</h1>
            <p className="text-muted-foreground">Veja sua posicao na classificacao</p>
          </div>
          <div className="flex items-center gap-2 p-1 bg-muted rounded-lg">
            <button
              onClick={() => setActiveTab('students')}
              className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'students' ? 'bg-white shadow text-foreground' : 'text-muted-foreground'}`}
            >
              <Users className="w-4 h-4 inline mr-2" />
              Alunos
            </button>
            {schools.length > 0 && (
              <button
                onClick={() => setActiveTab('schools')}
                className={`px-4 py-2 rounded-lg transition-colors ${activeTab === 'schools' ? 'bg-white shadow text-foreground' : 'text-muted-foreground'}`}
              >
                <School className="w-4 h-4 inline mr-2" />
                Escolas
              </button>
            )}
          </div>
        </div>

        {/* Top 3 Podium */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {(activeTab === 'students' ? students : schools).slice(0, 3).map((item, index) => {
            const isFirst = index === 0;
            const name = 'full_name' in item ? item.full_name : item.school_name;
            const score = 'total_score' in item ? item.total_score : item.avg_score;

            return (
              <Card key={index} className={`text-center ${isFirst ? 'ring-2 ring-yellow-400' : ''}`}>
                <CardContent className="pt-6">
                  <div className={`w-16 h-16 mx-auto mb-4 rounded-full flex items-center justify-center ${
                    index === 0 ? 'bg-yellow-100' : index === 1 ? 'bg-gray-100' : 'bg-amber-100'
                  }`}>
                    {getMedalIcon(index + 1)}
                  </div>
                  <p className="font-semibold">{name}</p>
                  <p className="text-sm text-muted-foreground">{item.state_code}</p>
                  <p className="text-2xl font-bold text-primary mt-2">
                    {'total_score' in item ? `${score} pts` : `${score.toFixed(1)}%`}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Full Ranking */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5" />
              Classificacao {activeTab === 'students' ? 'de Alunos' : 'de Escolas'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {(activeTab === 'students' ? students : schools).map((item, index) => {
                const name = 'full_name' in item ? item.full_name : item.school_name;
                const score = 'total_score' in item ? item.total_score : item.avg_score;
                const subtitle = 'school_name' in item ? item.school_name : `${item.total_students} alunos`;

                return (
                  <div
                    key={index}
                    className={`flex items-center gap-4 p-4 rounded-lg ${
                      index < 3 ? 'bg-muted/50' : 'hover:bg-muted/30'
                    } transition-colors`}
                  >
                    <div className="w-8 flex justify-center">
                      {getMedalIcon(item.rank)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">{name}</p>
                      <p className="text-sm text-muted-foreground">{subtitle} - {item.state_code}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-primary">
                        {'total_score' in item ? `${score} pts` : `${score.toFixed(1)}%`}
                      </p>
                      {'exams_completed' in item && (
                        <p className="text-xs text-muted-foreground">{item.exams_completed} provas</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
