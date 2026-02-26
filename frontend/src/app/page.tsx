import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, BookOpen, Trophy, Users, Zap } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f7d6] via-[#e8f4fc] to-[#d6f0fa] dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      {/* Hero Section */}
      <header className="relative overflow-hidden">
        <nav className="container mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center">
            <Image
              src="/onee_dark.png"
              alt="ONEE 2026"
              width={160}
              height={50}
              className="h-10 w-auto hidden dark:block"
            />
            <Image
              src="/onee_light.png"
              alt="ONEE 2026"
              width={160}
              height={50}
              className="h-10 w-auto dark:hidden"
            />
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="px-4 py-2 text-foreground hover:text-primary transition-colors"
            >
              Entrar
            </Link>
            <Link
              href="/cadastro"
              className="btn btn-md btn-primary"
            >
              Cadastrar
            </Link>
          </div>
        </nav>

        <div className="container mx-auto px-6 py-20 lg:py-32">
          <div className="max-w-3xl">
            <span className="inline-block px-4 py-1.5 bg-[#abc918]/20 text-[#7a8f12] dark:text-[#abc918] rounded-full text-sm font-medium mb-6 border border-[#abc918]/30">
              Edicao 2026
            </span>

            <h1 className="text-4xl lg:text-6xl font-bold leading-tight mb-6 text-gray-900 dark:text-white">
              Olimpiada Nacional de{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#abc918] to-[#219bd7]">
                Eficiencia Energetica
              </span>
            </h1>

            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl">
              Participe da maior competicao de conhecimento sobre eficiencia energetica do Brasil.
              Aprenda, compete e conquiste medalhas enquanto contribui para um futuro sustentavel.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link href="/cadastro" className="btn btn-lg btn-gradient">
                Inscreva-se Agora
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
              <Link href="/sobre" className="btn btn-lg btn-outline">
                Saiba Mais
              </Link>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="container mx-auto px-6 pb-20">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { value: '348.161', label: 'Inscricoes em 2025' },
              { value: '7.400', label: 'Escolas Participantes' },
              { value: '19.383', label: 'Professores' },
              { value: '3.031', label: 'Municipios' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-2xl p-6 text-center shadow-lg border border-gray-200/50 dark:border-gray-700/50"
              >
                <div className="text-3xl lg:text-4xl font-bold text-[#219bd7] mb-2">
                  {stat.value}
                </div>
                <div className="text-gray-600 dark:text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4 text-gray-900 dark:text-white">
              Como Funciona
            </h2>
            <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Uma jornada completa de aprendizado sobre eficiencia energetica
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: BookOpen,
                title: 'Aprenda',
                description:
                  'Acesse trilhas de aprendizado interativas com videos, materiais didaticos e games educativos.',
                gradient: 'from-[#abc918] to-[#8ba614]',
              },
              {
                icon: Trophy,
                title: 'Compete',
                description:
                  'Participe de quizzes, simulados e provas oficiais. Acompanhe seu ranking em tempo real.',
                gradient: 'from-[#219bd7] to-[#085b8e]',
              },
              {
                icon: Users,
                title: 'Conquiste',
                description:
                  'Ganhe medalhas de ouro, prata e bronze. Represente sua escola e sua distribuidora.',
                gradient: 'from-[#f6ca21] to-[#d4a91c]',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="bg-white dark:bg-gray-800 p-8 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow"
              >
                <div className={`w-14 h-14 bg-gradient-to-br ${feature.gradient} rounded-2xl flex items-center justify-center mb-6`}>
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-white">{feature.title}</h3>
                <p className="text-gray-600 dark:text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-[#abc918] to-[#219bd7] text-white">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold mb-6">
            Pronto para comecar?
          </h2>
          <p className="text-xl opacity-90 mb-8 max-w-2xl mx-auto">
            Inscricoes abertas para estudantes do 8o e 9o ano do Ensino Fundamental
            e 1a e 2a serie do Ensino Medio.
          </p>
          <Link
            href="/cadastro"
            className="btn btn-lg bg-white text-[#219bd7] hover:bg-white/90 font-semibold"
          >
            Fazer Inscricao
            <ArrowRight className="w-5 h-5 ml-2" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="mb-4">
                <Image
                  src="/onee_dark.png"
                  alt="ONEE 2026"
                  width={140}
                  height={45}
                  className="h-10 w-auto"
                />
              </div>
              <p className="text-sm mb-4">
                Uma iniciativa do Instituto ABRADEE em parceria com a ANEEL e
                distribuidoras de energia eletrica.
              </p>
              <Image
                src="/abradee_logo_dark.png"
                alt="Abradee"
                width={120}
                height={40}
                className="h-8 w-auto opacity-80"
              />
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Links Rapidos</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/sobre" className="hover:text-white transition-colors">Sobre a ONEE</Link></li>
                <li><Link href="/regulamento" className="hover:text-white transition-colors">Regulamento</Link></li>
                <li><Link href="/cronograma" className="hover:text-white transition-colors">Cronograma</Link></li>
                <li><Link href="/contato" className="hover:text-white transition-colors">Contato</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Para Escolas</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/escolas/como-participar" className="hover:text-white transition-colors">Como Participar</Link></li>
                <li><Link href="/escolas/materiais" className="hover:text-white transition-colors">Materiais Didaticos</Link></li>
                <li><Link href="/escolas/inscricao" className="hover:text-white transition-colors">Inscricao de Turmas</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Suporte</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/faq" className="hover:text-white transition-colors">Perguntas Frequentes</Link></li>
                <li><Link href="/ajuda" className="hover:text-white transition-colors">Central de Ajuda</Link></li>
                <li><a href="mailto:suporte@onee.org.br" className="hover:text-white transition-colors">suporte@onee.org.br</a></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-sm">
            <p>&copy; 2026 Instituto ABRADEE. Todos os direitos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
