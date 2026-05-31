'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { RefreshCw, ExternalLink } from 'lucide-react';

export const FinanceWidget: React.FC = () => {
  const [reliableNews, setReliableNews] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchNews = async () => {
    try {
      setLoading(true);
      setError(null);

      const newsRes = await api.getNews({ limite: 15 });
      if (newsRes && newsRes.items) {
        // Filtra matérias cujos autores correspondem a G1, BBC, Reuters, Estadão ou O Globo
        const filtered = newsRes.items.filter((item: any) =>
          ['G1', 'BBC', 'Estadão', 'Reuters', 'Globo'].some(source =>
            item.autor?.nome?.includes(source)
          )
        ).slice(0, 5); // Exibe até 5 notícias
        setReliableNews(filtered);
      }
    } catch (err) {
      console.error(err);
      setError('Notícias temporariamente indisponíveis');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNews();
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white/70 dark:bg-zinc-950/70 p-5 shadow-sm backdrop-blur-md animate-pulse">
        <div className="h-5 w-32 bg-zinc-200 dark:bg-zinc-800 rounded mb-4"></div>
        <div className="space-y-4">
          <div className="h-16 bg-zinc-200 dark:bg-zinc-800 rounded-xl"></div>
          <div className="h-16 bg-zinc-200 dark:bg-zinc-800 rounded-xl"></div>
          <div className="h-16 bg-zinc-200 dark:bg-zinc-800 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (error || reliableNews.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white/70 dark:bg-zinc-950/70 p-5 shadow-sm backdrop-blur-md text-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-2">{error || 'Sem notícias disponíveis'}</p>
        <button
          onClick={fetchNews}
          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold"
        >
          <RefreshCw className="h-3 w-3" /> Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-gradient-to-br from-white/80 to-zinc-50/80 dark:from-zinc-900/80 dark:to-zinc-950/80 p-5 shadow-sm backdrop-blur-md">
      <div className="flex justify-between items-center mb-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500 flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-600 animate-ping"></span>
          Plantão de Notícias
        </span>
        <button
          onClick={fetchNews}
          title="Atualizar notícias"
          className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {reliableNews.map((item) => (
          <a
            key={item.id}
            href={item.link_original || '#'}
            target="_blank"
            rel="noopener noreferrer"
            className="group/card block p-3 rounded-xl bg-white dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800/50 hover:border-blue-500/50 hover:shadow-md transition-all duration-200"
          >
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[9px] font-semibold text-blue-600 dark:text-blue-400 uppercase tracking-tight">
                <span>{item.autor?.nome || 'Fonte'}</span>
                <span className="text-zinc-400 dark:text-zinc-500 font-medium">
                  {new Date(item.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <h4 className="text-xs font-bold text-zinc-800 dark:text-zinc-200 line-clamp-2 leading-snug group-hover/card:text-blue-600 dark:group-hover/card:text-blue-400 transition-colors flex items-start gap-1 justify-between">
                <span>{item.titulo}</span>
                <ExternalLink className="h-3 w-3 shrink-0 text-zinc-400 group-hover/card:text-blue-500 transition-colors mt-0.5" />
              </h4>
            </div>
          </a>
        ))}
      </div>

      <div className="mt-4 flex justify-between items-center text-[9px] text-zinc-400 dark:text-zinc-500 border-t pt-2 border-zinc-100 dark:border-zinc-800/80">
        <span>Fontes: G1, O Globo, BBC, Reuters</span>
      </div>
    </div>
  );
};
