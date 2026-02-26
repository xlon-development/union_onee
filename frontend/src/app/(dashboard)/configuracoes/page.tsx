'use client';

import { useState } from 'react';
import { Lock, Bell, Eye, EyeOff, Shield, Save } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';
import { authApi } from '@/lib/api';

export default function ConfiguracoesPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
  });

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('As senhas nao conferem');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres');
      return;
    }

    setIsLoading(true);

    try {
      await authApi.changePassword(passwordData.currentPassword, passwordData.newPassword);
      setSuccess('Senha alterada com sucesso!');
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error changing password:', err);
      setError('Erro ao alterar senha. Verifique a senha atual.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold">Configuracoes</h1>
          <p className="text-muted-foreground">Gerencie suas preferencias e seguranca</p>
        </div>

        {/* Change Password */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Alterar Senha
            </CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="alert alert-destructive mb-4">
                {error}
              </div>
            )}
            {success && (
              <div className="alert alert-success mb-4">
                {success}
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div className="relative">
                <Input
                  label="Senha atual"
                  type={showPassword ? 'text' : 'password'}
                  value={passwordData.currentPassword}
                  onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                  placeholder="********"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-9 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>

              <Input
                label="Nova senha"
                type={showPassword ? 'text' : 'password'}
                value={passwordData.newPassword}
                onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                placeholder="********"
              />

              <Input
                label="Confirmar nova senha"
                type={showPassword ? 'text' : 'password'}
                value={passwordData.confirmPassword}
                onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                placeholder="********"
              />

              <Button type="submit" isLoading={isLoading}>
                <Save className="w-4 h-4 mr-2" />
                Alterar senha
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5" />
              Notificacoes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <label className="flex items-center justify-between p-4 bg-muted/50 rounded-lg cursor-pointer">
                <div>
                  <p className="font-medium">Notificacoes por email</p>
                  <p className="text-sm text-muted-foreground">Receba atualizacoes sobre provas e atividades</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.email}
                  onChange={(e) => setNotifications({ ...notifications, email: e.target.checked })}
                  className="toggle"
                />
              </label>

              <label className="flex items-center justify-between p-4 bg-muted/50 rounded-lg cursor-pointer">
                <div>
                  <p className="font-medium">Notificacoes push</p>
                  <p className="text-sm text-muted-foreground">Receba alertas no navegador</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.push}
                  onChange={(e) => setNotifications({ ...notifications, push: e.target.checked })}
                  className="toggle"
                />
              </label>

              <label className="flex items-center justify-between p-4 bg-muted/50 rounded-lg cursor-pointer">
                <div>
                  <p className="font-medium">Notificacoes por SMS</p>
                  <p className="text-sm text-muted-foreground">Receba lembretes de provas por SMS</p>
                </div>
                <input
                  type="checkbox"
                  checked={notifications.sms}
                  onChange={(e) => setNotifications({ ...notifications, sms: e.target.checked })}
                  className="toggle"
                />
              </label>
            </div>
          </CardContent>
        </Card>

        {/* Privacy */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Privacidade
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <label className="flex items-center justify-between p-4 bg-muted/50 rounded-lg cursor-pointer">
                <div>
                  <p className="font-medium">Perfil publico</p>
                  <p className="text-sm text-muted-foreground">Permitir que outros vejam seu perfil no ranking</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="toggle"
                />
              </label>

              <label className="flex items-center justify-between p-4 bg-muted/50 rounded-lg cursor-pointer">
                <div>
                  <p className="font-medium">Mostrar progresso</p>
                  <p className="text-sm text-muted-foreground">Exibir seu progresso para professores</p>
                </div>
                <input
                  type="checkbox"
                  defaultChecked
                  className="toggle"
                />
              </label>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
