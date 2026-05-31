'use client';

import { useEffect, useRef } from 'react';
import { api } from '../services/api';

export function AnalyticsTracker() {
  const tracked = useRef(false);

  useEffect(() => {
    // Registra o hit apenas uma vez por carregamento de página (evita double-tracking em desenvolvimento/Strict Mode)
    if (tracked.current) return;
    tracked.current = true;

    const trackHit = async () => {
      try {
        await api.registerHit();
      } catch (err) {
        console.error('Falha ao registrar hit de analise:', err);
      }
    };

    trackHit();
  }, []);

  return null;
}
