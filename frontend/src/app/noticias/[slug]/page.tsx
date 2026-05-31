'use client';

import React, { useEffect, useState, use } from 'react';
import Link from 'next/link';
import { api, API_BASE_URL } from '../../../services/api';
import { NewsItem } from '../../../components/NewsCard';
import { WeatherWidget } from '../../../components/WeatherWidget';
import { FinanceWidget } from '../../../components/FinanceWidget';
import { AdBanner } from '../../../components/AdBanner';
import { Share2, Clock, Calendar, ArrowLeft, Send, Award, Film, Volume2 } from 'lucide-react';

interface Params {
  slug: string;
}

export default function NewsDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = use(params);

  const [news, setNews] = useState<NewsItem | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState<boolean>(false);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await api.getNewsBySlug(slug);
        setNews(data);
      } catch (err) {
        console.error(err);
        setError('Não foi possível carregar os detalhes desta notícia.');
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [slug]);

  // Controla o fechamento e a rolagem ao abrir o lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsLightboxOpen(false);
      }
    };
    if (isLightboxOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isLightboxOpen]);

  // Formata datas
  const formattedDate = news ? new Date(news.created_at).toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }) : '';

  // Helper para obter URL de mídias do backend
  const getMediaUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    if (url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
    return url;
  };

  // Converte URLs do Youtube para link de incorporação (embed)
  const getYoutubeEmbedUrl = (url?: string) => {
    if (!url) return '';
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = url.match(regExp);
    if (match && match[2].length === 11) {
      return `https://www.youtube.com/embed/${match[2]}`;
    }
    return url;
  };

  // Compartilhamento em redes sociais
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = news ? encodeURIComponent(news.titulo) : '';

  const copyToClipboard = () => {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-6 w-32 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
        <div className="h-10 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
        <div className="h-6 w-1/2 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
        <div className="h-96 w-full bg-zinc-200 dark:bg-zinc-800 rounded-2xl"></div>
      </div>
    );
  }

  if (error || !news) {
    return (
      <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-100 dark:border-zinc-800 p-8 shadow-sm">
        <h3 className="text-lg font-bold text-zinc-800 dark:text-zinc-200">{error || 'Notícia não encontrada'}</h3>
        <Link href="/" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:underline">
          <ArrowLeft className="h-4 w-4" /> Voltar para a página inicial
        </Link>
      </div>
    );
  }

  // Gera o JSON-LD para SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    'headline': news.titulo,
    'description': news.subtitulo || '',
    'image': [getMediaUrl(news.imagem_capa)],
    'datePublished': news.created_at,
    'dateModified': news.updated_at,
    'author': [{
      '@type': 'Person',
      'name': news.autor?.nome || 'Redação',
    }]
  };

  return (
    <>
      {/* Script SEO JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="flex flex-col gap-6">
        {/* Breadcrumb e Voltar */}
        <div className="flex items-center justify-between text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <Link href="/" className="hover:text-blue-600 font-semibold transition-colors">Início</Link>
            <span>/</span>
            {news.categoria && (
              <Link href={`/?categoriaId=${news.categoria.id}`} className="hover:text-blue-600 font-semibold transition-colors">
                {news.categoria.nome}
              </Link>
            )}
            <span>/</span>
            <span className="text-zinc-400 truncate max-w-[200px]">{news.titulo}</span>
          </div>
          <Link href="/" className="flex items-center gap-1.5 font-bold text-blue-600 hover:text-blue-700 transition-colors">
            <ArrowLeft className="h-3.5 w-3.5" /> Ver todas
          </Link>
        </div>

        {/* Layout Geral */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Matéria */}
          <article className="lg:col-span-2 rounded-3xl border border-zinc-100 dark:border-zinc-800/80 bg-white dark:bg-zinc-900 p-6 md:p-10 shadow-sm flex flex-col gap-6">
            
            {/* Categoria e Meta */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-50 dark:border-zinc-800 pb-4">
              {news.categoria && (
                <span className="rounded-full bg-blue-600 px-3.5 py-1 text-xs font-bold text-white uppercase tracking-wider">
                  {news.categoria.nome}
                </span>
              )}
              <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {formattedDate}</span>
              </div>
            </div>

            {/* Títulos */}
            <div className="space-y-4">
              <h1 className="text-2xl md:text-4xl font-extrabold text-zinc-950 dark:text-white leading-tight">
                {news.titulo}
              </h1>
              {news.subtitulo && (
                <p className="text-base md:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed font-medium border-l-2 border-blue-500 pl-4">
                  {news.subtitulo}
                </p>
              )}
            </div>

            {/* Autor */}
            <div className="flex items-center gap-3 bg-zinc-50 dark:bg-zinc-950 p-3.5 rounded-2xl border border-zinc-100 dark:border-zinc-800/50">
              <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-zinc-800 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold">
                {news.autor?.nome ? news.autor.nome.charAt(0) : 'R'}
              </div>
              <div className="text-xs">
                <p className="font-bold text-zinc-900 dark:text-zinc-200">Por {news.autor?.nome || 'Redação'}</p>
                <p className="text-zinc-400 dark:text-zinc-500">{news.autor?.email || 'contato@guanhaesnoticias.com'}</p>
              </div>
            </div>

            {/* Compartilhamento Rápido */}
            <div className="flex items-center gap-2 pb-2">
              <span className="text-xs text-zinc-400 font-bold uppercase tracking-wider mr-2">Compartilhar:</span>
              <a
                href={`https://api.whatsapp.com/send?text=${shareText}%20${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 hover:scale-105 transition-transform"
                title="Compartilhar no WhatsApp"
              >
                <Send className="h-4.5 w-4.5" />
              </a>
              <a
                href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-xl bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 hover:scale-105 transition-transform"
                title="Compartilhar no Facebook"
              >
                <Share2 className="h-4.5 w-4.5" />
              </a>
              <button
                onClick={copyToClipboard}
                className="px-3 py-1.5 rounded-xl border border-zinc-100 dark:border-zinc-800 text-xs font-semibold text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
              >
                {copied ? 'Link Copiado!' : 'Copiar Link'}
              </button>
            </div>

            {/* Imagem de Capa */}
            {news.imagem_capa && (
              <div 
                className="relative overflow-hidden rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 cursor-pointer group/image"
                onClick={() => setIsLightboxOpen(true)}
              >
                <img
                  src={getMediaUrl(news.imagem_capa)}
                  alt={news.titulo}
                  className="w-full max-h-[450px] object-cover transition-transform duration-500 group-hover/image:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-black/10 opacity-0 group-hover/image:opacity-100 transition-opacity flex items-center justify-center">
                  <span className="bg-black/60 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full flex items-center gap-1">
                    🔍 Clique para ampliar
                  </span>
                </div>
              </div>
            )}

            {/* Áudio Incorporado */}
            {news.audio_url && (
              <div className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-100 dark:border-zinc-800/80 p-4 rounded-2xl flex flex-col gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
                  <Volume2 className="h-4.5 w-4.5 text-blue-500" /> Ouça esta matéria
                </div>
                <audio controls className="w-full mt-1.5 focus:outline-none">
                  <source src={getMediaUrl(news.audio_url)} type="audio/mpeg" />
                  Seu navegador não suporta tocador de áudio.
                </audio>
              </div>
            )}

            {/* Conteúdo Textual */}
            <div className="text-zinc-800 dark:text-zinc-100 text-base leading-relaxed space-y-6">
              {news.conteudo.split('\n').filter(p => p.trim() !== '').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>

            {/* Vídeo Incorporado */}
            {news.video_url && (
              <div className="border-t border-zinc-100 dark:border-zinc-800 pt-6 flex flex-col gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
                  <Film className="h-4.5 w-4.5 text-blue-500" /> Vídeo relacionado
                </div>
                
                {news.video_url.includes('youtube.com') || news.video_url.includes('youtu.be') ? (
                  <div className="relative aspect-video w-full overflow-hidden rounded-2xl shadow-sm">
                    <iframe
                      src={getYoutubeEmbedUrl(news.video_url)}
                      title="Vídeo relacionado"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 h-full w-full border-0"
                    />
                  </div>
                ) : (
                  <video controls className="w-full rounded-2xl shadow-sm border border-zinc-100 dark:border-zinc-800 focus:outline-none">
                    <source src={getMediaUrl(news.video_url)} type="video/mp4" />
                    Seu navegador não suporta tocador de vídeo.
                  </video>
                )}
              </div>
            )}

          </article>

          {/* Sidebar */}
          <aside className="flex flex-col gap-6 lg:pl-4">
            <WeatherWidget />
            <FinanceWidget />
            
            <div className="sticky top-20">
              <AdBanner posicao="lateral" />
            </div>
          </aside>
        </div>
      </div>

      {/* Lightbox Modal */}
      {isLightboxOpen && news.imagem_capa && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm transition-all duration-300 animate-fadeIn"
          onClick={() => setIsLightboxOpen(false)}
        >
          <style dangerouslySetInnerHTML={{__html: `
            @keyframes fadeIn {
              from { opacity: 0; }
              to { opacity: 1; }
            }
            @keyframes zoomIn {
              from { transform: scale(0.95); opacity: 0; }
              to { transform: scale(1); opacity: 1; }
            }
            .animate-fadeIn {
              animation: fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }
            .animate-zoomIn {
              animation: zoomIn 0.2s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }
          `}} />
          <button 
            className="absolute top-4 right-4 text-white/80 hover:text-white p-2 rounded-full bg-zinc-900/60 hover:bg-zinc-800/80 transition-all focus:outline-none"
            onClick={(e) => {
              e.stopPropagation();
              setIsLightboxOpen(false);
            }}
            title="Fechar Visualização"
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div 
            className="relative max-w-[90vw] max-h-[90vh] overflow-hidden rounded-lg shadow-2xl flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={getMediaUrl(news.imagem_capa)}
              alt={news.titulo}
              className="max-w-full max-h-[85vh] object-contain select-none animate-zoomIn"
            />
          </div>
          <div className="absolute bottom-4 left-4 right-4 text-center text-zinc-300 text-xs md:text-sm font-medium line-clamp-1 pointer-events-none drop-shadow">
            {news.titulo}
          </div>
        </div>
      )}
    </>
  );
}
