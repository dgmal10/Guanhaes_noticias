'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api, getUserSession } from '../../../services/api';
import { Mail, Lock, LogIn, AlertCircle } from 'lucide-react';
import Link from 'next/link';

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Se já estiver logado, redireciona para o dashboard
  useEffect(() => {
    if (getUserSession()) {
      router.push('/admin/dashboard');
    }
    
    if (searchParams.get('expired') === 'true') {
      setError('Sua sessão expirou. Por favor, faça login novamente.');
    }
  }, [router, searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !senha) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await api.login(email, senha);
      router.push('/admin/dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Falha no login. Verifique suas credenciais.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center py-6 px-4">
      <div className="w-full max-w-md rounded-3xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-xl flex flex-col gap-6">
        
        {/* Logo / Header */}
        <div className="text-center">
          <div className="inline-flex rounded-2xl bg-blue-600 px-4 py-2 text-white font-extrabold text-xl tracking-tighter mb-4">
            GN
          </div>
          <h2 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Área do Redator</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5">
            Faça login com sua conta corporativa para gerenciar o portal.
          </p>
        </div>

        {/* Feedback de erro */}
        {error && (
          <div className="flex items-center gap-2 rounded-2xl bg-rose-50 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/50 p-4 text-xs font-semibold text-rose-600 dark:text-rose-400">
            <AlertCircle className="h-4.5 w-4.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">E-mail Corporativo</label>
            <div className="relative flex items-center">
              <input
                type="email"
                required
                placeholder="nome@guanhaesnoticias.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-3 pl-11 text-sm text-zinc-800 dark:text-zinc-200 focus:border-blue-500 focus:outline-none transition-colors"
              />
              <Mail className="absolute left-4 h-4.5 w-4.5 text-zinc-400" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">Senha de Acesso</label>
            <div className="relative flex items-center">
              <input
                type="password"
                required
                placeholder="Sua senha secreta"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 px-4 py-3 pl-11 text-sm text-zinc-800 dark:text-zinc-200 focus:border-blue-500 focus:outline-none transition-colors"
              />
              <Lock className="absolute left-4 h-4.5 w-4.5 text-zinc-400" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 flex items-center justify-center gap-2 rounded-2xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/20 hover:bg-blue-700 disabled:opacity-50 transition-all cursor-pointer"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            ) : (
              <>
                <LogIn className="h-4.5 w-4.5" /> Entrar no Painel
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-zinc-50 dark:border-zinc-800/80">
          <Link href="/" className="text-xs text-zinc-400 hover:text-blue-500 transition-colors">
            Voltar para o Portal Público
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <div className="flex h-96 w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    }>
      <AdminLoginForm />
    </Suspense>
  );
}
