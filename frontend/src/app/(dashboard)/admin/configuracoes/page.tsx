'use client';

import { useState } from 'react';
import { Settings, Bell, Shield, Database, Globe, Mail, Save } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';

export default function ConfiguracoesPage() {
  const [activeTab, setActiveTab] = useState('geral');

  const tabs = [
    { id: 'geral', label: 'Geral', icon: Settings },
    { id: 'notificacoes', label: 'Notificacoes', icon: Bell },
    { id: 'seguranca', label: 'Seguranca', icon: Shield },
    { id: 'integracao', label: 'Integracoes', icon: Database },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold">Configuracoes</h1>
          <p className="text-muted-foreground">Gerencie as configuracoes do sistema</p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-64 space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-primary text-white'
                      : 'hover:bg-muted'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1">
            {activeTab === 'geral' && (
              <Card>
                <CardHeader>
                  <CardTitle>Configuracoes Gerais</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-2">Nome da Edicao</label>
                      <Input defaultValue="ONEE 2026" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Ano da Edicao</label>
                      <Input type="number" defaultValue="2026" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Data de Inicio das Inscricoes</label>
                      <Input type="date" defaultValue="2026-03-01" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Data de Encerramento</label>
                      <Input type="date" defaultValue="2026-11-30" />
                    </div>
                  </div>
                  <Button>
                    <Save className="w-4 h-4 mr-2" />
                    Salvar Alteracoes
                  </Button>
                </CardContent>
              </Card>
            )}

            {activeTab === 'notificacoes' && (
              <Card>
                <CardHeader>
                  <CardTitle>Configuracoes de Notificacoes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    'Notificar novos cadastros',
                    'Notificar conclusao de provas',
                    'Notificar novos comentarios',
                    'Resumo diario por email',
                  ].map((item, i) => (
                    <label key={i} className="flex items-center justify-between p-4 border rounded-lg">
                      <span>{item}</span>
                      <input type="checkbox" className="toggle" defaultChecked={i < 2} />
                    </label>
                  ))}
                </CardContent>
              </Card>
            )}

            {activeTab === 'seguranca' && (
              <Card>
                <CardHeader>
                  <CardTitle>Configuracoes de Seguranca</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Tempo de Sessao (minutos)</label>
                    <Input type="number" defaultValue="1440" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Tentativas de Login</label>
                    <Input type="number" defaultValue="5" />
                  </div>
                  <label className="flex items-center justify-between p-4 border rounded-lg">
                    <span>Exigir verificacao de email</span>
                    <input type="checkbox" className="toggle" defaultChecked />
                  </label>
                  <label className="flex items-center justify-between p-4 border rounded-lg">
                    <span>Habilitar autenticacao 2FA</span>
                    <input type="checkbox" className="toggle" />
                  </label>
                </CardContent>
              </Card>
            )}

            {activeTab === 'integracao' && (
              <Card>
                <CardHeader>
                  <CardTitle>Integracoes</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Mail className="w-8 h-8 text-primary" />
                        <div>
                          <p className="font-medium">Servidor de Email</p>
                          <p className="text-sm text-muted-foreground">SMTP configurado</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">Conectado</span>
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Database className="w-8 h-8 text-accent" />
                        <div>
                          <p className="font-medium">Banco de Dados</p>
                          <p className="text-sm text-muted-foreground">PostgreSQL 16</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-green-100 text-green-700 rounded text-sm">Conectado</span>
                    </div>
                  </div>
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <Globe className="w-8 h-8 text-purple-600" />
                        <div>
                          <p className="font-medium">API Externa INEP</p>
                          <p className="text-sm text-muted-foreground">Importacao de escolas</p>
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-sm">Nao configurado</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
