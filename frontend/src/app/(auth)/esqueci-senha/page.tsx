'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Mail } from 'lucide-react';
import { Button, Input } from '@/components/ui';

interface ForgotPasswordForm {
  email: string;
}

export default function EsqueciSenhaPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordForm>();

  const onSubmit = async (data: ForgotPasswordForm) => {
    setIsLoading(true);
    setError('');

    try {
      // Simulate API call - would be: await authApi.forgotPassword(data.email)
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSuccess(true);
    } catch {
      setError('Erro ao enviar email de recuperacao');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center p-8">
        <div className="w-full max-w-md text-center">
          <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-success" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Email enviado!</h1>
          <p className="text-muted-foreground mb-6">
            Se o email informado estiver cadastrado, voce recebera um link para redefinir sua senha.
          </p>
          <Link href="/login" className="btn btn-primary">
            Voltar para o login
          </Link>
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
        </div>

        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para o login
        </Link>

        <h1 className="text-2xl font-bold mb-2">Esqueceu sua senha?</h1>
        <p className="text-muted-foreground mb-8">
          Digite seu email e enviaremos um link para redefinir sua senha.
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

          <Button type="submit" className="w-full" isLoading={isLoading}>
            Enviar link de recuperacao
          </Button>
        </form>
      </div>
    </div>
  );
}
