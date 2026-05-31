import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { API_BASE_URL } from '../services/api';

export interface Category {
  id: number;
  nome: string;
}

export interface Author {
  id: number;
  nome: string;
  email: string;
}

export interface NewsItem {
  id: number;
  titulo: string;
  subtitulo?: string;
  conteudo: string;
  imagem_capa?: string;
  video_url?: string;
  audio_url?: string;
  slug: string;
  categoria?: Category;
  autor?: Author;
  created_at: string;
  updated_at: string;
  link_original?: string;
}

interface NewsCardProps {
  news: NewsItem;
  featured?: boolean;
}

export const NewsCard: React.FC<NewsCardProps> = ({ news, featured = false }) => {
  const formattedDate = new Date(news.created_at).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  const getMediaUrl = (url?: string) => {
    if (!url) return '/placeholder-news.jpg'; // Se não houver capa, usa um placeholder local ou padrão
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    if (url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
    return url;
  };

  const isExternal = !!news.link_original;

  if (featured) {
    // Layout de destaque principal vertical: título em cima, imagem no meio, detalhes e subtítulo embaixo
    const content = (
      <div className="flex flex-col gap-0">
        {/* 1. TÍTULO EM CIMA */}
        <div className="p-6 md:p-8 pb-4">
          <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 mb-3">
            {news.categoria && (
              <span className="rounded-full bg-blue-600 px-3 py-1 text-[10px] font-bold text-white tracking-wide uppercase">
                {news.categoria.nome}
              </span>
            )}
            <span>Por <strong>{news.autor?.nome || 'Redação'}</strong></span>
            <span>•</span>
            <span>{formattedDate}</span>
          </div>
          <h2 className="text-2xl md:text-4xl font-extrabold text-zinc-900 dark:text-white leading-tight group-hover:text-blue-600 transition-colors">
            {news.titulo}
          </h2>
        </div>

        {/* 2. IMAGEM NO MEIO */}
        <div className="relative w-full h-72 md:h-[480px] overflow-hidden border-y border-zinc-100 dark:border-zinc-800">
          <img
            src={getMediaUrl(news.imagem_capa)}
            alt={news.titulo}
            className="absolute inset-0 h-full w-full object-cover group-hover:scale-[1.01] transition-transform duration-700 ease-out"
          />
        </div>

        {/* 3. SUBTÍTULO / NOTÍCIA EMBAIXO */}
        <div className="p-6 md:p-8 pt-5 flex flex-col justify-between">
          {news.subtitulo && (
            <p className="text-sm md:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed font-semibold mb-4 line-clamp-3">
              {news.subtitulo}
            </p>
          )}
          <p className="text-xs md:text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed mb-6">
            {news.conteudo}
          </p>
          <div className="flex items-center text-sm font-bold text-blue-600 group-hover:text-blue-700">
            {isExternal ? 'Ver reportagem original' : 'Ler notícia completa'}
            <svg className="ml-1.5 h-4 w-4 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    );

    if (isExternal) {
      return (
        <a 
          href={news.link_original} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="group block overflow-hidden rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-md hover:shadow-xl transition-all duration-300"
        >
          {content}
        </a>
      );
    }

    return (
      <Link 
        href={`/noticias/${news.slug}`} 
        className="group block overflow-hidden rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-md hover:shadow-xl transition-all duration-300"
      >
        {content}
      </Link>
    );
  }

  // Layout padrão de Card Vertical
  const standardContent = (
    <>
      <div className="relative h-48 overflow-hidden">
        <img
          src={getMediaUrl(news.imagem_capa)}
          alt={news.titulo}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        {news.categoria && (
          <span className="absolute top-3 left-3 rounded-full bg-blue-600 px-3 py-0.5 text-[10px] font-semibold text-white tracking-wide uppercase">
            {news.categoria.nome}
          </span>
        )}
        {news.video_url && (
          <span className="absolute bottom-3 right-3 rounded-full bg-black/70 p-1.5 text-white">
            <svg className="h-4 w-4 fill-current" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </span>
        )}
      </div>
      <div className="flex flex-col flex-1 p-5">
        <div className="flex-1">
          <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 mb-2">
            <span>{news.autor?.nome || 'Redação'}</span>
            <span>•</span>
            <span>{formattedDate}</span>
          </div>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-white leading-snug group-hover:text-blue-600 transition-colors line-clamp-2">
            {news.titulo}
          </h3>
          {news.subtitulo && (
            <p className="mt-2 text-xs text-zinc-650 dark:text-zinc-300 line-clamp-2">
              {news.subtitulo}
            </p>
          )}
        </div>
        <div className="mt-4 pt-3 border-t border-zinc-50 dark:border-zinc-800 flex items-center text-xs font-semibold text-blue-600 group-hover:text-blue-700">
          {isExternal ? 'Ver reportagem original' : 'Ler notícia'}
          <svg className="ml-1 h-3 w-3 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </>
  );

  if (isExternal) {
    return (
      <a 
        href={news.link_original} 
        target="_blank" 
        rel="noopener noreferrer" 
        className="group flex flex-col h-full overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm hover:shadow-xl transition-all duration-300"
      >
        {standardContent}
      </a>
    );
  }

  return (
    <Link 
      href={`/noticias/${news.slug}`} 
      className="group flex flex-col h-full overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 shadow-sm hover:shadow-xl transition-all duration-300"
    >
      {standardContent}
    </Link>
  );
};
