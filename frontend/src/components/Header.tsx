'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { api, getUserSession, UserSession } from '../services/api';
import { Search, Sun, Moon, User, LayoutDashboard, LogOut, Menu, X } from 'lucide-react';

interface Category {
  id: number;
  nome: string;
}

interface TickerItem {
  label: string;
  valor: string;
  variacao: string;
  isPositive: boolean;
}

export const Header: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const isAdminArea = pathname?.startsWith('/admin');
  
  const [categories, setCategories] = useState<Category[]>([]);
  const [session, setSession] = useState<UserSession | null>(null);
  const [busca, setBusca] = useState<string>('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [tickerItems, setTickerItems] = useState<TickerItem[]>([]);

  // Carrega categorias, busca da URL, sessão do usuário e feed em tempo real
  useEffect(() => {
    const init = async () => {
      try {
        const cats = await api.getCategories();
        setCategories(cats);
      } catch (err) {
        console.error('Falha ao obter categorias no header:', err);
      }

      try {
        const finance = await api.getFinance();
        if (finance) {
          const items: TickerItem[] = [
            {
              label: 'DÓLAR',
              valor: `R$ ${finance.dolar.valor}`,
              variacao: finance.dolar.variacao,
              isPositive: parseFloat(finance.dolar.variacao) >= 0
            },
            {
              label: 'EURO',
              valor: `R$ ${finance.euro.valor}`,
              variacao: finance.euro.variacao,
              isPositive: parseFloat(finance.euro.variacao) >= 0
            },
            {
              label: 'BITCOIN',
              valor: `R$ ${finance.bitcoin.valor}`,
              variacao: finance.bitcoin.variacao,
              isPositive: parseFloat(finance.bitcoin.variacao) >= 0
            },
            {
              label: 'IBOVESPA',
              valor: `${finance.ibovespa.valor} pts`,
              variacao: finance.ibovespa.variacao,
              isPositive: parseFloat(finance.ibovespa.variacao) >= 0
            }
          ];
          setTickerItems(items);
        }
      } catch (err) {
        console.error('Falha ao obter cotações para o ticker:', err);
        setTickerItems([
          { label: 'DÓLAR', valor: 'R$ 5.10', variacao: '+0.15', isPositive: true },
          { label: 'EURO', valor: 'R$ 5.52', variacao: '-0.08', isPositive: false },
          { label: 'BITCOIN', valor: 'R$ 348.500,00', variacao: '+1.40', isPositive: true },
          { label: 'IBOVESPA', valor: '128.120 pts', variacao: '+0.12', isPositive: true }
        ]);
      }

      setSession(getUserSession());
      
      const buscaQuery = searchParams.get('busca');
      if (buscaQuery) {
        setBusca(buscaQuery);
      } else {
        setBusca('');
      }

      // Inicializa o tema do localStorage ou prefere dark
      if (typeof window !== 'undefined') {
        const savedTheme = localStorage.getItem('theme') as 'light' | 'dark';
        const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const initialTheme = savedTheme || (systemPrefersDark ? 'dark' : 'light');
        setTheme(initialTheme);
        document.documentElement.classList.toggle('dark', initialTheme === 'dark');
      }
    };
    init();
  }, [searchParams]);

  // Handler para busca por texto
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (busca.trim()) {
      router.push(`/?busca=${encodeURIComponent(busca.trim())}`);
    } else {
      router.push('/');
    }
  };

  // Handler para alternar tema
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
  };

  // Handler para logout
  const handleLogout = async () => {
    await api.logout();
    setSession(null);
    router.push('/');
  };

  const currentDate = new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="sticky top-0 z-50 w-full border-b border-zinc-100 dark:border-zinc-800 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md transition-colors duration-300">
      {/* Ticker de Cotações em Tempo Real */}
      {tickerItems.length > 0 && (
        <div className="w-full bg-zinc-950 text-white py-2 px-4 md:px-8 text-[11px] border-b border-zinc-800 flex items-center gap-3 overflow-hidden select-none">
          <span className="flex items-center gap-1.5 bg-blue-600 px-2.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider shrink-0 animate-pulse shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
            Bolsa de Valores
          </span>
          <div className="overflow-hidden relative w-full flex items-center">
            <div className="animate-marquee whitespace-nowrap flex gap-12 text-zinc-300 font-medium">
              {tickerItems.map((item, idx) => (
                <span key={idx} className="flex items-center gap-2 hover:text-white cursor-pointer transition-colors">
                  <span className="text-zinc-500 font-bold text-[9px] uppercase">{item.label}:</span>
                  <span className="text-white font-bold">{item.valor}</span>
                  <span className={`text-[10px] font-bold ${item.isPositive ? 'text-emerald-400' : 'text-rose-500'}`}>
                    {item.isPositive ? '▲' : '▼'} {item.variacao}%
                  </span>
                </span>
              ))}
              {/* Duplicado para rolagem infinita contínua */}
              {tickerItems.map((item, idx) => (
                <span key={`dup-${idx}`} className="flex items-center gap-2 hover:text-white cursor-pointer transition-colors">
                  <span className="text-zinc-500 font-bold text-[9px] uppercase">{item.label}:</span>
                  <span className="text-white font-bold">{item.valor}</span>
                  <span className={`text-[10px] font-bold ${item.isPositive ? 'text-emerald-400' : 'text-rose-500'}`}>
                    {item.isPositive ? '▲' : '▼'} {item.variacao}%
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Top Bar - Data e Botões Rápidos */}
      <div className="hidden sm:flex h-10 w-full items-center justify-between border-b border-zinc-50 dark:border-zinc-900 px-4 md:px-8 text-xs text-zinc-500 dark:text-zinc-400">
        <span className="capitalize">{currentDate}</span>
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleTheme} 
            className="flex items-center gap-1.5 hover:text-zinc-800 dark:hover:text-zinc-200 transition-colors"
            title="Alternar Tema"
          >
            {theme === 'light' ? (
              <>
                <Moon className="h-3.5 w-3.5 text-zinc-600" /> Modo Escuro
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-400" /> Modo Claro
              </>
            )}
          </button>
          {isAdminArea && session && (
            <>
              <span>|</span>
              <div className="flex items-center gap-3">
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">Olá, {session.nome.split(' ')[0]}</span>
                <span>•</span>
                <button onClick={handleLogout} className="flex items-center gap-1 hover:text-rose-600 transition-colors font-bold">
                  <LogOut className="h-3.5 w-3.5" /> Sair do Painel
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Bar - Logo e Pesquisa */}
      <div className="flex h-16 items-center justify-between px-4 md:px-8">
        {/* Mobile Menu Button */}
        <button
          className="sm:hidden text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="rounded-xl bg-blue-600 px-3 py-1.5 text-white font-extrabold tracking-tighter text-lg md:text-xl group-hover:bg-blue-700 transition-all duration-300">
            GN
          </div>
          <span className="font-extrabold text-lg md:text-xl tracking-tight text-zinc-900 dark:text-white group-hover:text-blue-600 transition-colors">
            Guanhães <span className="text-blue-600">Notícias</span>
          </span>
        </Link>

        {/* Search Input */}
        <form onSubmit={handleSearch} className="hidden sm:flex relative max-w-xs w-64 items-center">
          <input
            type="text"
            placeholder="Pesquisar notícias..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-1.5 pl-10 text-xs text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:border-blue-500 focus:outline-none transition-colors"
          />
          <Search className="absolute left-3.5 h-4 w-4 text-zinc-400" />
        </form>

        {/* Mobile Controls */}
        <div className="sm:hidden flex items-center gap-3">
          <button onClick={toggleTheme} className="text-zinc-600 dark:text-zinc-300">
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5 text-amber-400" />}
          </button>
          {isAdminArea && session && (
            <button onClick={handleLogout} className="text-rose-600" title="Sair do Painel">
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Navigation Bar - Categorias (Desktop) */}
      <nav className="hidden sm:flex h-11 items-center justify-start overflow-x-auto border-t border-zinc-50 dark:border-zinc-900 px-8 py-1.5 scrollbar-thin">
        <Link
          href="/"
          className={`mr-6 text-xs font-bold uppercase tracking-wider transition-colors ${
            !searchParams.get('categoriaId') ? 'text-blue-600' : 'text-zinc-500 dark:text-zinc-400 hover:text-blue-600'
          }`}
        >
          Página Inicial
        </Link>
        {categories.map((cat) => {
          const isActive = searchParams.get('categoriaId') === String(cat.id);
          return (
            <Link
              key={cat.id}
              href={`/?categoriaId=${cat.id}`}
              className={`mr-6 text-xs font-bold uppercase tracking-wider transition-colors ${
                isActive ? 'text-blue-600' : 'text-zinc-500 dark:text-zinc-400 hover:text-blue-600'
              }`}
            >
              {cat.nome}
            </Link>
          );
        })}
      </nav>

      {/* Mobile Drawer (Menu) */}
      {mobileMenuOpen && (
        <div className="sm:hidden border-t border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 absolute top-16 left-0 right-0 shadow-lg flex flex-col gap-4 max-h-[80vh] overflow-y-auto">
          {/* Search bar inside drawer */}
          <form onSubmit={handleSearch} className="relative flex items-center">
            <input
              type="text"
              placeholder="Pesquisar notícias..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              className="w-full rounded-full border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 px-4 py-2 pl-10 text-sm text-zinc-800 dark:text-zinc-200 focus:border-blue-500 focus:outline-none"
            />
            <Search className="absolute left-3.5 h-4 w-4 text-zinc-400" />
          </form>

          {/* Categories links */}
          <div className="flex flex-col gap-2.5">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Categorias</span>
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`text-sm font-semibold py-1 border-b border-zinc-50 dark:border-zinc-900/50 ${
                !searchParams.get('categoriaId') ? 'text-blue-600' : 'text-zinc-600 dark:text-zinc-300'
              }`}
            >
              Página Inicial
            </Link>
            {categories.map((cat) => {
              const isActive = searchParams.get('categoriaId') === String(cat.id);
              return (
                <Link
                  key={cat.id}
                  href={`/?categoriaId=${cat.id}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-sm font-semibold py-1 border-b border-zinc-50 dark:border-zinc-900/50 ${
                    isActive ? 'text-blue-600' : 'text-zinc-600 dark:text-zinc-300'
                  }`}
                >
                  {cat.nome}
                </Link>
              );
            })}
          </div>

          {/* Admin controls */}
          {isAdminArea && session && (
            <div className="pt-2 border-t border-zinc-100 dark:border-zinc-900 flex flex-col gap-2">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Administração</span>
              <button
                onClick={() => {
                  handleLogout();
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 text-sm font-bold text-rose-600 py-1.5 text-left"
              >
                <LogOut className="h-4.5 w-4.5" /> Sair do Painel
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
