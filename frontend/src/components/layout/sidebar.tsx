'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import {
  Home,
  BookOpen,
  FileText,
  Trophy,
  BarChart3,
  Users,
  Settings,
  HelpCircle,
  ChevronLeft,
  GraduationCap,
  Building2,
  UserCheck,
  ClipboardList,
  Zap,
} from 'lucide-react';
import { useUIStore, useAuthStore } from '@/lib/store';

const studentNavItems = [
  { href: '/aluno', label: 'Inicio', icon: Home },
  { href: '/aluno/trilhas', label: 'Trilhas de Aprendizado', icon: BookOpen },
  { href: '/aluno/provas', label: 'Provas', icon: FileText },
  { href: '/aluno/ranking', label: 'Ranking', icon: Trophy },
  { href: '/aluno/progresso', label: 'Meu Progresso', icon: BarChart3 },
];

const teacherNavItems = [
  { href: '/professor', label: 'Inicio', icon: Home },
  { href: '/professor/turmas', label: 'Minhas Turmas', icon: Users },
  { href: '/professor/inscricoes', label: 'Inscricoes', icon: GraduationCap },
  { href: '/professor/relatorios', label: 'Relatorios', icon: BarChart3 },
];

const coordinatorNavItems = [
  { href: '/coordenador', label: 'Inicio', icon: Home },
  { href: '/coordenador/escolas', label: 'Escolas', icon: GraduationCap },
  { href: '/coordenador/professores', label: 'Professores', icon: Users },
  { href: '/coordenador/inscricoes', label: 'Inscricoes', icon: ClipboardList },
  { href: '/coordenador/relatorios', label: 'Relatorios', icon: BarChart3 },
];

const articulatorNavItems = [
  { href: '/articulador', label: 'Inicio', icon: Home },
  { href: '/articulador/escolas', label: 'Escolas', icon: GraduationCap },
  { href: '/articulador/acompanhamento', label: 'Acompanhamento', icon: UserCheck },
  { href: '/articulador/relatorios', label: 'Relatorios', icon: BarChart3 },
];

const distributorNavItems = [
  { href: '/distribuidora', label: 'Inicio', icon: Home },
  { href: '/distribuidora/municipios', label: 'Municipios', icon: Building2 },
  { href: '/distribuidora/escolas', label: 'Escolas', icon: GraduationCap },
  { href: '/distribuidora/energia', label: 'Dados de Energia', icon: Zap },
  { href: '/distribuidora/relatorios', label: 'Relatorios', icon: BarChart3 },
];

const adminNavItems = [
  { href: '/admin', label: 'Dashboard', icon: Home },
  { href: '/admin/usuarios', label: 'Usuarios', icon: Users },
  { href: '/admin/escolas', label: 'Escolas', icon: GraduationCap },
  { href: '/admin/provas', label: 'Provas', icon: FileText },
  { href: '/admin/conteudos', label: 'Conteudos', icon: BookOpen },
  { href: '/admin/relatorios', label: 'Relatorios', icon: BarChart3 },
  { href: '/admin/configuracoes', label: 'Configuracoes', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { sidebarOpen, toggleSidebar } = useUIStore();
  const { session } = useAuthStore();

  const getNavItems = () => {
    switch (session?.role) {
      case 'student':
        return studentNavItems;
      case 'teacher':
        return teacherNavItems;
      case 'coordinator':
        return coordinatorNavItems;
      case 'articulator':
        return articulatorNavItems;
      case 'distributor_admin':
        return distributorNavItems;
      case 'admin':
      case 'super_admin':
        return adminNavItems;
      default:
        return studentNavItems;
    }
  };

  const navItems = getNavItems();

  return (
    <aside
      className={clsx(
        'sidebar',
        sidebarOpen ? 'sidebar-expanded' : 'sidebar-collapsed',
        'fixed left-0 top-0 z-40 h-screen bg-white dark:bg-gray-900 border-r border-border transition-all duration-300'
      )}
      style={{ width: sidebarOpen ? '280px' : '80px' }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-border">
        {sidebarOpen ? (
          <Link href="/" className="flex items-center">
            <Image
              src="/onee_dark.png"
              alt="ONEE 2026"
              width={140}
              height={40}
              className="h-9 w-auto hidden dark:block"
            />
            <Image
              src="/onee_light.png"
              alt="ONEE 2026"
              width={140}
              height={40}
              className="h-9 w-auto dark:hidden"
            />
          </Link>
        ) : (
          <Link href="/" className="flex items-center justify-center w-full">
            <div className="w-8 h-8 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
          </Link>
        )}
        <button
          onClick={toggleSidebar}
          className={clsx(
            'p-2 rounded-lg hover:bg-muted transition-colors',
            !sidebarOpen && 'absolute right-2'
          )}
          aria-label={sidebarOpen ? 'Recolher menu' : 'Expandir menu'}
        >
          <ChevronLeft
            className={clsx(
              'w-5 h-5 transition-transform duration-300',
              !sidebarOpen && 'rotate-180'
            )}
          />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-3">
          {navItems.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
            const Icon = item.icon;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={clsx(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-foreground hover:bg-muted'
                  )}
                >
                  <Icon className="w-5 h-5 flex-shrink-0" />
                  {sidebarOpen && <span>{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-border p-4">
        <Link
          href="/ajuda"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-foreground hover:bg-muted transition-colors"
        >
          <HelpCircle className="w-5 h-5 flex-shrink-0" />
          {sidebarOpen && <span>Ajuda</span>}
        </Link>
      </div>
    </aside>
  );
}
