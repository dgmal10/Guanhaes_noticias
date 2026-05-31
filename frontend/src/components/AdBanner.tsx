'use client';

import React, { useEffect, useState } from 'react';
import { api, API_BASE_URL } from '../services/api';

export interface Ad {
  id: number;
  empresa: string;
  banner: string;
  link?: string;
  posicao: 'topo' | 'lateral' | 'rodape' | 'meio';
  ativo: boolean;
  data_inicio?: string;
  data_fim?: string;
}

interface AdBannerProps {
  posicao: 'topo' | 'lateral' | 'rodape' | 'meio';
}

export const AdBanner: React.FC<AdBannerProps> = ({ posicao }) => {
  const [ads, setAds] = useState<Ad[]>([]);
  const [currentAd, setCurrentAd] = useState<Ad | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAds = async () => {
      try {
        const activeAds = await api.getAds();
        // Filtra pela posição solicitada
        const filtered = activeAds.filter((ad: Ad) => ad.posicao === posicao);
        setAds(filtered);
        
        // Se houver anúncios, escolhe um aleatoriamente para rotacionar
        if (filtered.length > 0) {
          const randomIndex = Math.floor(Math.random() * filtered.length);
          setCurrentAd(filtered[randomIndex]);
        }
      } catch (err) {
        console.error('Erro ao buscar publicidade:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
  }, [posicao]);

  const getMediaUrl = (url?: string) => {
    if (!url) return '';
    if (url.startsWith('http') || url.startsWith('data:')) return url;
    if (url.startsWith('/uploads/')) return `${API_BASE_URL}${url}`;
    return url;
  };

  if (loading) {
    return (
      <div className={`animate-pulse bg-zinc-100 dark:bg-zinc-800 rounded-2xl flex items-center justify-center ${
        posicao === 'topo' ? 'h-24 w-full' :
        posicao === 'rodape' ? 'h-28 w-full' :
        posicao === 'lateral' ? 'h-64 w-full' : 'h-32 w-full'
      }`}>
        <span className="text-[10px] text-zinc-400 font-semibold tracking-wider uppercase">Carregando Publicidade...</span>
      </div>
    );
  }

  // Se houver anúncio ativo, renderiza o banner com link
  if (currentAd) {
    const handleAdClick = async () => {
      try {
        await api.clickAd(currentAd.id);
      } catch (err) {
        console.error('Erro ao registrar clique de publicidade:', err);
      }
    };

    const content = (
      <img
        src={getMediaUrl(currentAd.banner)}
        alt={`Publicidade - ${currentAd.empresa}`}
        className="w-full h-full object-cover rounded-2xl border border-zinc-100 dark:border-zinc-800"
      />
    );

    return (
      <div className={`relative overflow-hidden rounded-2xl shadow-sm hover:shadow-md transition-shadow ${
        posicao === 'topo' ? 'h-24 w-full' :
        posicao === 'rodape' ? 'h-28 w-full' :
        posicao === 'lateral' ? 'h-64 w-full' : 'h-32 w-full'
      }`}>
        <span className="absolute top-1.5 right-2 text-[8px] bg-black/40 text-white rounded px-1 tracking-widest uppercase font-bold z-10">Patrocinado</span>
        {currentAd.link ? (
          <a 
            href={currentAd.link} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="block w-full h-full"
            onClick={handleAdClick}
          >
            {content}
          </a>
        ) : (
          <div className="w-full h-full">{content}</div>
        )}
      </div>
    );
  }

  // Fallback: Exibe um placeholder de autopropaganda (anuncie aqui)
  return (
    <div className={`group relative bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-zinc-900 dark:to-zinc-950 border border-dashed border-blue-200 dark:border-zinc-800 rounded-2xl flex flex-col items-center justify-center p-4 hover:border-blue-400 dark:hover:border-zinc-600 transition-colors ${
      posicao === 'topo' ? 'h-24 w-full' :
      posicao === 'rodape' ? 'h-28 w-full' :
      posicao === 'lateral' ? 'h-64 w-full' : 'h-32 w-full'
    }`}>
      <span className="absolute top-1.5 right-2 text-[8px] border border-blue-200 dark:border-zinc-800 text-blue-600 dark:text-zinc-500 rounded px-1 tracking-widest uppercase font-bold">Anúncio</span>
      <div className="text-center">
        <h5 className="text-sm font-extrabold text-blue-900 dark:text-zinc-300">Guanhães Notícias</h5>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">Anuncie sua empresa aqui</p>
        <a
          href="mailto:comercial@guanhaesnoticias.com.br?subject=Anunciar%20no%20Portal"
          className="mt-3 inline-block bg-blue-600 group-hover:bg-blue-700 text-white font-semibold text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-full shadow-sm hover:shadow transition-all"
        >
          Fale Conosco
        </a>
      </div>
    </div>
  );
};
