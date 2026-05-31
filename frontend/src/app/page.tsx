'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { api } from '../services/api';
import { NewsCard, NewsItem } from '../components/NewsCard';
import { WeatherWidget } from '../components/WeatherWidget';
import { FinanceWidget } from '../components/FinanceWidget';
import { AdBanner } from '../components/AdBanner';
import { ChevronLeft, ChevronRight, Newspaper, Calendar } from 'lucide-react';

function HomeContent() {
  const searchParams = useSearchParams();
  
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [pagina, setPagina] = useState<number>(1);
  const [totalPaginas, setTotalPaginas] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const busca = searchParams.get('busca') || undefined;
  const categoriaId = searchParams.get('categoriaId') ? parseInt(searchParams.get('categoriaId')!, 10) : undefined;

  useEffect(() => {
    const fetchNews = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.getNews({
          busca,
          categoriaId,
          pagina,
          limite: 9,
        });
        setNewsList(res.items);
        setTotal(res.total);
        setTotalPaginas(res.totalPaginas);
      } catch (err) {
        console.error(err);
        setError('Não foi possível carregar as notícias. Tente novamente mais tarde.');
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, [busca, categoriaId, pagina]);

  // Reseta para página 1 se mudar o filtro
  useEffect(() => {
    setPagina(1);
  }, [busca, categoriaId]);

  // Separa a notícia em destaque e as demais
  const destaque = newsList[0];
  const secundarias = newsList.slice(1, 3);
  const restantes = newsList.slice(3);

  return (
    <div className="flex flex-col gap-6">
      {/* Banner Superior */}
      <div className="w-full">
        <AdBanner posicao="topo" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Coluna Principal (Notícias) */}
        <div className="lg:col-span-2 flex flex-col gap-8">
          
          {loading ? (
            // Skeleton de Carregamento
            <div className="space-y-8 animate-pulse">
              <div className="h-96 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div>
                <div className="h-64 bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div>
              </div>
            </div>
          ) : error ? (
            <div className="text-center py-12 rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 shadow-sm">
              <Newspaper className="h-12 w-12 text-zinc-400 mx-auto mb-3" />
              <p className="text-zinc-600 dark:text-zinc-300 font-semibold">{error}</p>
            </div>
          ) : newsList.length === 0 ? (
            <div className="text-center py-16 rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-8">
              <Newspaper className="h-12 w-12 text-zinc-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">Nenhuma notícia encontrada</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                Tente alterar os termos da busca ou filtre por outra categoria.
              </p>
            </div>
          ) : (
            <>
              {/* Notícias em Destaque (Apenas na página 1 e se não houver busca textual ativa) */}
              {pagina === 1 && !busca && (
                <div className="flex flex-col gap-6">
                  <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600">Em Destaque</h2>
                  </div>
                  {destaque && <NewsCard news={destaque} featured={true} />}
                  
                  {secundarias.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {secundarias.map((news) => (
                        <NewsCard key={news.id} news={news} />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Grid de Últimas Notícias */}
              <div className="flex flex-col gap-6">
                <div className="border-b border-zinc-100 dark:border-zinc-800 pb-3 flex justify-between items-center">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    {busca ? `Resultados para "${busca}"` : 'Últimas Publicações'}
                  </h2>
                  <span className="text-[10px] text-zinc-400 font-medium">Total: {total} notícias</span>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Se for página 1 sem busca, renderiza os "restantes". Senão, renderiza toda a lista */}
                  {(pagina === 1 && !busca ? restantes : newsList).map((news) => (
                    <NewsCard key={news.id} news={news} />
                  ))}
                </div>

                {/* Paginação */}
                {totalPaginas > 1 && (
                  <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 pt-6 mt-4">
                    <button
                      onClick={() => setPagina((p) => Math.max(p - 1, 1))}
                      disabled={pagina === 1}
                      className="flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-white dark:disabled:hover:bg-zinc-900 transition-colors"
                    >
                      <ChevronLeft className="h-4 w-4" /> Anterior
                    </button>
                    <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                      Página {pagina} de {totalPaginas}
                    </span>
                    <button
                      onClick={() => setPagina((p) => Math.min(p + 1, totalPaginas))}
                      disabled={pagina === totalPaginas}
                      className="flex items-center gap-1 text-xs font-semibold px-4 py-2 rounded-xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:hover:bg-white dark:disabled:hover:bg-zinc-900 transition-colors"
                    >
                      Próxima <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Sidebar Lateral */}
        <aside className="flex flex-col gap-6 lg:pl-4">
          <WeatherWidget />
          <FinanceWidget />
          
          <div className="sticky top-20">
            <AdBanner posicao="lateral" />
          </div>
        </aside>
      </div>

      {/* Banner de Rodapé */}
      <div className="w-full mt-6">
        <AdBanner posicao="rodape" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={
      <div className="flex h-96 w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}
