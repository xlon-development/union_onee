import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  title: 'ONEE 2026 - Olimpiada Nacional de Eficiencia Energetica',
  description: 'Plataforma da Olimpiada Nacional de Eficiencia Energetica - Instituto ABRADEE',
  keywords: ['ONEE', 'Olimpiada', 'Eficiencia Energetica', 'ABRADEE', 'Educacao'],
  authors: [{ name: 'Instituto ABRADEE' }],
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" />
        <link rel="stylesheet" href="/design-system.css" />
      </head>
      <body className="min-h-screen antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
