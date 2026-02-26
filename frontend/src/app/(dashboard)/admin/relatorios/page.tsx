'use client';

import { useState } from 'react';
import { BarChart3, Download, Filter, TrendingUp, Users, GraduationCap, Trophy } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';

export default function RelatoriosPage() {
  const [selectedReport, setSelectedReport] = useState('geral');

  const reports = [
    { id: 'geral', title: 'Visao Geral', description: 'Metricas gerais da olimpiada', icon: BarChart3 },
    { id: 'participacao', title: 'Participacao', description: 'Inscricoes por estado e escola', icon: Users },
    { id: 'desempenho', title: 'Desempenho', description: 'Notas e aproveitamento', icon: TrendingUp },
    { id: 'ranking', title: 'Rankings', description: 'Classificacao de alunos e escolas', icon: Trophy },
    { id: 'engajamento', title: 'Engajamento', description: 'Acesso e conclusao de conteudos', icon: GraduationCap },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Relatorios</h1>
            <p className="text-muted-foreground">Analise dados e gere relatorios</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <Filter className="w-4 h-4 mr-2" />
              Filtrar
            </Button>
            <Button>
              <Download className="w-4 h-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Report Types */}
          <div className="lg:col-span-1 space-y-2">
            {reports.map((report) => {
              const Icon = report.icon;
              return (
                <button
                  key={report.id}
                  onClick={() => setSelectedReport(report.id)}
                  className={`w-full p-4 rounded-lg text-left transition-colors ${
                    selectedReport === report.id
                      ? 'bg-primary text-white'
                      : 'bg-card hover:bg-muted border'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <div>
                      <p className="font-medium">{report.title}</p>
                      <p className={`text-sm ${selectedReport === report.id ? 'text-white/80' : 'text-muted-foreground'}`}>
                        {report.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Report Content */}
          <div className="lg:col-span-3">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5" />
                  {reports.find(r => r.id === selectedReport)?.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  <div className="p-4 bg-primary-50 rounded-xl text-center">
                    <p className="text-3xl font-bold text-primary">7</p>
                    <p className="text-sm text-muted-foreground">Usuarios</p>
                  </div>
                  <div className="p-4 bg-accent-50 rounded-xl text-center">
                    <p className="text-3xl font-bold text-accent">7</p>
                    <p className="text-sm text-muted-foreground">Escolas</p>
                  </div>
                  <div className="p-4 bg-success-50 rounded-xl text-center">
                    <p className="text-3xl font-bold text-success">2</p>
                    <p className="text-sm text-muted-foreground">Provas</p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-xl text-center">
                    <p className="text-3xl font-bold text-purple-600">21</p>
                    <p className="text-sm text-muted-foreground">Conteudos</p>
                  </div>
                </div>

                <div className="h-64 bg-muted/30 rounded-xl flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <BarChart3 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                    <p>Graficos serao exibidos aqui</p>
                    <p className="text-sm">Selecione um periodo para visualizar</p>
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar PDF
                  </Button>
                  <Button variant="outline">
                    <Download className="w-4 h-4 mr-2" />
                    Exportar Excel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
