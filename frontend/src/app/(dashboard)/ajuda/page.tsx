'use client';

import { useState } from 'react';
import { HelpCircle, Book, MessageCircle, Mail, Phone, ChevronDown, ChevronRight, ExternalLink } from 'lucide-react';
import { DashboardLayout } from '@/components/layout/dashboard-layout';
import { Card, CardHeader, CardTitle, CardContent, Button } from '@/components/ui';

interface FAQ {
  question: string;
  answer: string;
}

const faqs: FAQ[] = [
  {
    question: 'O que e a ONEE?',
    answer: 'A Olimpiada Nacional de Eficiencia Energetica (ONEE) e uma iniciativa educacional que visa conscientizar estudantes sobre o uso racional de energia eletrica. A olimpiada e voltada para alunos do 8o e 9o ano do Ensino Fundamental.',
  },
  {
    question: 'Como posso me inscrever?',
    answer: 'Para participar, voce precisa que sua escola esteja cadastrada na plataforma. O professor responsavel fara a inscricao dos alunos. Apos a inscricao, voce recebera um email com suas credenciais de acesso.',
  },
  {
    question: 'Quais sao as fases da olimpiada?',
    answer: 'A ONEE e dividida em tres fases: Fase 1 (nivel escola) - todos os alunos participam; Fase 2 (nivel regional) - classificados da fase anterior; Fase 3 (nivel nacional) - finalistas de todo o Brasil.',
  },
  {
    question: 'Como funciona o sistema de pontuacao?',
    answer: 'Voce ganha pontos ao completar conteudos, realizar quizzes e provas. O progresso na trilha de aprendizado tambem contribui para sua pontuacao. Quanto mais voce estudar e praticar, mais pontos acumula!',
  },
  {
    question: 'Perdi minha senha. O que fazer?',
    answer: 'Na tela de login, clique em "Esqueci minha senha". Voce recebera um email com instrucoes para criar uma nova senha. Caso nao receba o email, verifique sua pasta de spam ou entre em contato com o suporte.',
  },
  {
    question: 'Posso acessar a plataforma pelo celular?',
    answer: 'Sim! A plataforma ONEE e totalmente responsiva e pode ser acessada de qualquer dispositivo com acesso a internet - computador, tablet ou smartphone.',
  },
  {
    question: 'Como sao calculadas as medalhas e conquistas?',
    answer: 'As conquistas sao desbloqueadas conforme voce avanca nos estudos. Voce ganha medalhas ao completar modulos, atingir pontuacoes especificas em provas, manter sequencias de estudo, e muito mais!',
  },
];

export default function AjudaPage() {
  const [openFAQ, setOpenFAQ] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenFAQ(openFAQ === index ? null : index);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 animate-slide-up">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Central de Ajuda</h1>
          <p className="text-muted-foreground">Encontre respostas para suas duvidas sobre a ONEE</p>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
                  <Book className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Guia do Usuario</p>
                  <p className="text-sm text-muted-foreground">Aprenda a usar a plataforma</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-secondary-100 rounded-xl flex items-center justify-center">
                  <MessageCircle className="w-6 h-6 text-secondary" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Fale Conosco</p>
                  <p className="text-sm text-muted-foreground">Entre em contato</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow cursor-pointer">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-success-100 rounded-xl flex items-center justify-center">
                  <ExternalLink className="w-6 h-6 text-success" />
                </div>
                <div>
                  <p className="font-semibold text-foreground">Site Oficial</p>
                  <p className="text-sm text-muted-foreground">Visite onee.org.br</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <HelpCircle className="w-5 h-5" />
              Perguntas Frequentes
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {faqs.map((faq, index) => (
                <div key={index} className="border border-border rounded-lg overflow-hidden">
                  <button
                    onClick={() => toggleFAQ(index)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
                  >
                    <span className="font-medium text-foreground">{faq.question}</span>
                    {openFAQ === index ? (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>
                  {openFAQ === index && (
                    <div className="px-4 pb-4 text-muted-foreground">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Contact Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Precisa de mais ajuda?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-secondary-100 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Email</p>
                  <p className="text-muted-foreground">suporte@onee.org.br</p>
                  <p className="text-sm text-muted-foreground mt-1">Resposta em ate 24 horas</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                  <Phone className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">Telefone</p>
                  <p className="text-muted-foreground">0800 123 4567</p>
                  <p className="text-sm text-muted-foreground mt-1">Seg a Sex, 8h as 18h</p>
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong className="text-foreground">Dica:</strong> Antes de entrar em contato, verifique se sua duvida ja foi respondida nas Perguntas Frequentes acima. Isso pode agilizar a resolucao do seu problema!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
