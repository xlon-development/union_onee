'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import { Button, Input } from '@/components/ui';
import { authApi } from '@/lib/api';

interface RegisterForm {
  full_name: string;
  email: string;
  cpf: string;
  password: string;
  confirmPassword: string;
}

export default function CadastroPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>();

  const password = watch('password');

  const onSubmit = async (data: RegisterForm) => {
    setIsLoading(true);
    setError('');

    try {
      await authApi.register({
        full_name: data.full_name,
        email: data.email,
        password: data.password,
        cpf: data.cpf.replace(/\D/g, ''),
        role: 'student',
      });

      setSuccess(true);
      setTimeout(() => router.push('/login'), 2000);
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Erro ao cadastrar';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-success" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold mb-2">Cadastro realizado!</h1>
          <p className="text-muted-foreground">Redirecionando para o login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        {/* Logos */}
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

        <h1 className="text-2xl font-bold mb-2">Criar conta</h1>
        <p className="text-muted-foreground mb-8">
          Preencha os dados abaixo para se inscrever na ONEE 2026
        </p>

        {error && (
          <div className="alert alert-destructive mb-6">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Nome completo"
            placeholder="Seu nome completo"
            error={errors.full_name?.message}
            {...register('full_name', {
              required: 'Nome e obrigatorio',
              minLength: { value: 3, message: 'Minimo 3 caracteres' },
            })}
          />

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

          <Input
            label="CPF"
            placeholder="000.000.000-00"
            error={errors.cpf?.message}
            {...register('cpf', {
              required: 'CPF e obrigatorio',
              onChange: (e) => {
                e.target.value = formatCPF(e.target.value);
              },
              validate: (value) => {
                const cpf = value.replace(/\D/g, '');
                return cpf.length === 11 || 'CPF invalido';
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
                minLength: { value: 6, message: 'Minimo 6 caracteres' },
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

          <Input
            label="Confirmar senha"
            type={showPassword ? 'text' : 'password'}
            placeholder="********"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword', {
              required: 'Confirme a senha',
              validate: (value) => value === password || 'Senhas nao conferem',
            })}
          />

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Criar conta
          </Button>
        </form>

        <p className="text-center text-muted-foreground mt-8">
          Ja tem uma conta?{' '}
          <Link href="/login" className="text-primary hover:underline">
            Entrar
          </Link>
        </p>
      </div>
    </div>
  );
}
