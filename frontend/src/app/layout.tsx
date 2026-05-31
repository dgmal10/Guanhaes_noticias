import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Suspense } from 'react';
import { AnalyticsTracker } from '../components/AnalyticsTracker';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Guanhães Notícias — O Portal de Informações da Região',
  description: 'Fique por dentro das últimas notícias de Guanhães, Minas Gerais, do Brasil e do mundo. Cobertura completa em tempo real.',
  metadataBase: new URL('http://localhost:3000'),
  openGraph: {
    title: 'Guanhães Notícias — O Portal de Informações da Região',
    description: 'Fique por dentro das últimas notícias de Guanhães, Minas Gerais, do Brasil e do mundo.',
    type: 'website',
    locale: 'pt_BR',
    siteName: 'Guanhães Notícias',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 transition-colors duration-300">
        <AnalyticsTracker />
        <Suspense fallback={<div className="h-24 w-full bg-white dark:bg-zinc-950 border-b border-zinc-150 dark:border-zinc-800" />}>
          <Header />
        </Suspense>
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 flex flex-col gap-6">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
