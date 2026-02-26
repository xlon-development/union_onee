'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Zap, Users, ChevronDown } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

interface LoginForm {
  email: string;
  password: string;
}

const DEMO_USERS = [
  { email: 'aluno@onee.gov.br', password: 'teste123', role: 'Aluno', description: 'Estudante do 8o ano' },
  { email: 'professor@onee.gov.br', password: 'teste123', role: 'Professor', description: 'Professora de Ciencias' },
  { email: 'coordenador@onee.gov.br', password: 'teste123', role: 'Coordenador', description: 'Coordenador Estadual SP' },
  { email: 'distribuidora@onee.gov.br', password: 'teste123', role: 'Distribuidora', description: 'Admin CPFL Paulista' },
  { email: 'articulador@onee.gov.br', password: 'teste123', role: 'Articulador', description: 'Articulador Regional' },
  { email: 'gestor@onee.gov.br', password: 'teste123', role: 'Admin', description: 'Gestor MEC' },
  { email: 'admin@onee.gov.br', password: 'teste123', role: 'Super Admin', description: 'Administrador do Sistema' },
];

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [showDemoUsers, setShowDemoUsers] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginForm>();

  const selectDemoUser = (user: typeof DEMO_USERS[0]) => {
    setValue('email', user.email);
    setValue('password', user.password);
    setShowDemoUsers(false);
  };

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setError('');

    try {
      const response = await authApi.login(data.email, data.password);
      const { user, accessToken, refreshToken } = response.data.data;

      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      // Get full user data with session
      const meResponse = await authApi.getMe();
      setAuth(meResponse.data.data.user, meResponse.data.data.session);

      // Redirect based on role
      switch (user.role) {
        case 'student':
          router.push('/aluno');
          break;
        case 'teacher':
          router.push('/professor');
          break;
        case 'coordinator':
          router.push('/coordenador');
          break;
        case 'articulator':
          router.push('/articulador');
          break;
        case 'distributor_admin':
          router.push('/distribuidora');
          break;
        case 'admin':
        case 'super_admin':
          router.push('/admin');
          break;
        default:
          router.push('/aluno');
      }
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro ao fazer login';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Logos - ONEE and Abradee with Light/Dark mode */}
          <div className="flex items-center justify-between mb-8">
            <Link href="/" className="flex items-center">
              <Image
                src="/onee_dark.png"
                alt="ONEE 2026"
                width={140}
                height={45}
                className="h-10 w-auto hidden dark:block"
              />
              <Image
                src="/onee_light.png"
                alt="ONEE 2026"
                width={140}
                height={45}
                className="h-10 w-auto dark:hidden"
              />
            </Link>

            {/* Abradee Logo */}
            <div className="h-10">
              <Image
                src="/abradee_logo_dark.png"
                alt="Abradee"
                width={120}
                height={40}
                className="h-10 w-auto hidden dark:block"
              />
              <Image
                src="/abradee_logo_light.png"
                alt="Abradee"
                width={120}
                height={40}
                className="h-10 w-auto dark:hidden"
              />
            </div>
          </div>

          <h1 className="text-2xl font-bold mb-2">Bem-vindo de volta!</h1>
          <p className="text-muted-foreground mb-8">
            Entre com suas credenciais para acessar a plataforma
          </p>

          {error && (
            <div className="alert alert-destructive mb-6">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <Input
              label="E-mail"
              type="email"
              placeholder="seu@email.com"
              error={errors.email?.message}
              {...register('email', {
                required: 'E-mail e obrigatorio',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'E-mail invalido',
                },
              })}
            />

            <div className="relative">
              <Input
                label="Senha"
                type={showPassword ? 'text' : 'password'}
                placeholder="********"
                error={errors.password?.message}
                {...register('password', {
                  required: 'Senha e obrigatoria',
                  minLength: {
                    value: 6,
                    message: 'Minimo 6 caracteres',
                  },
                })}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-9 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="checkbox" />
                <span className="text-sm">Lembrar de mim</span>
              </label>
              <Link
                href="/esqueci-senha"
                className="text-sm text-primary hover:underline"
              >
                Esqueceu a senha?
              </Link>
            </div>

            <Button type="submit" className="w-full" isLoading={isLoading}>
              Entrar
            </Button>
          </form>

          {/* Demo Users Section */}
          <div className="mt-6 pt-6 border-t border-border">
            <button
              type="button"
              onClick={() => setShowDemoUsers(!showDemoUsers)}
              className="w-full flex items-center justify-between px-4 py-3 bg-muted/50 hover:bg-muted rounded-lg transition-colors"
            >
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <span className="text-sm font-medium">Usuarios Demo</span>
              </div>
              <ChevronDown className={`w-5 h-5 transition-transform ${showDemoUsers ? 'rotate-180' : ''}`} />
            </button>

            {showDemoUsers && (
              <div className="mt-2 bg-card border border-border rounded-lg overflow-hidden shadow-lg">
                <div className="p-3 bg-muted/30 border-b border-border">
                  <p className="text-xs text-muted-foreground">
                    Clique em um usuario para preencher automaticamente
                  </p>
                </div>
                <div className="max-h-64 overflow-y-auto">
                  {DEMO_USERS.map((user) => (
                    <button
                      key={user.email}
                      type="button"
                      onClick={() => selectDemoUser(user)}
                      className="w-full px-4 py-3 flex items-center justify-between hover:bg-muted/50 transition-colors border-b border-border last:border-b-0"
                    >
                      <div className="text-left">
                        <div className="font-medium text-sm">{user.role}</div>
                        <div className="text-xs text-muted-foreground">{user.description}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs font-mono text-muted-foreground">{user.email}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="text-center text-muted-foreground mt-8">
            Nao tem uma conta?{' '}
            <Link href="/cadastro" className="text-primary hover:underline">
              Cadastre-se
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Image/Branding */}
      <div className="hidden lg:flex flex-1 bg-black items-center justify-center p-12">
        <div className="text-white text-center max-w-md">
          <div className="mb-8 flex justify-center">
            <Image
              src="/onee_dark.png"
              alt="ONEE 2026"
              width={200}
              height={65}
              className="h-16 w-auto"
            />
          </div>
          <h2 className="text-3xl font-bold mb-4">
            Olimpiada Nacional de Eficiencia Energetica
          </h2>
          <p className="text-lg opacity-90">
            Aprenda sobre eficiencia energetica de forma divertida e interativa.
            Participe, compete e conquiste medalhas!
          </p>

          {/* Abradee Logo on gradient side - always dark version for contrast */}
          <div className="mt-12 flex justify-center">
            <Image
              src="/abradee_logo_dark.png"
              alt="Abradee - Associacao Brasileira de Distribuidores de Energia Eletrica"
              width={180}
              height={60}
              className="h-12 w-auto"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
