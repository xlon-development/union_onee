'use client';

import { useState } from 'react';
import { User, Mail, Phone, Camera, Save } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button, Input } from '@/components/ui';
import { useAuthStore } from '@/lib/store';
import { authApi } from '@/lib/api';

export default function PerfilPage() {
  const { user, setAuth, session } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      const response = await authApi.updateProfile(formData);
      setAuth(response.data.data.user, session);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error('Error updating profile:', err);
      setError('Erro ao atualizar perfil');
    } finally {
      setIsLoading(false);
    }
  };

  const getRoleLabel = (role: string | undefined) => {
    const labels: Record<string, string> = {
      student: 'Aluno',
      teacher: 'Professor',
      coordinator: 'Coordenador',
      articulator: 'Articulador',
      distributor_admin: 'Administrador de Distribuidora',
      admin: 'Administrador',
      super_admin: 'Super Administrador',
    };
    return labels[role || ''] || role;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up max-w-2xl">
        <div>
          <h1 className="text-2xl font-bold">Meu Perfil</h1>
          <p className="text-muted-foreground">Gerencie suas informacoes pessoais</p>
        </div>

        {/* Avatar Section */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center">
                  {user?.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt=""
                      className="w-24 h-24 rounded-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-primary" />
                  )}
                </div>
                <button className="absolute bottom-0 right-0 w-8 h-8 bg-primary text-white rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors">
                  <Camera className="w-4 h-4" />
                </button>
              </div>
              <div>
                <h2 className="text-xl font-semibold">{user?.full_name}</h2>
                <p className="text-muted-foreground">{user?.email}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-primary-100 text-primary rounded-full text-sm font-medium">
                  {getRoleLabel(user?.role)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Profile Form */}
        <Card>
          <CardHeader>
            <CardTitle>Informacoes Pessoais</CardTitle>
          </CardHeader>
          <CardContent>
            {error && (
              <div className="alert alert-destructive mb-4">
                {error}
              </div>
            )}
            {success && (
              <div className="alert alert-success mb-4">
                Perfil atualizado com sucesso!
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Nome completo"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                icon={<User className="w-4 h-4" />}
              />

              <Input
                label="E-mail"
                type="email"
                value={user?.email || ''}
                disabled
                icon={<Mail className="w-4 h-4" />}
                helperText="O email nao pode ser alterado"
              />

              <Input
                label="Telefone"
                type="tel"
                placeholder="(00) 00000-0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                icon={<Phone className="w-4 h-4" />}
              />

              <div className="pt-4">
                <Button type="submit" isLoading={isLoading}>
                  <Save className="w-4 h-4 mr-2" />
                  Salvar alteracoes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
