'use client';

import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { Sun, Cloud, CloudRain, CloudSnow, CloudLightning, Wind, Droplets, RefreshCw } from 'lucide-react';

interface WeatherData {
  temp: number;
  tempMin: number;
  tempMax: number;
  descricao: string;
  umidade: number;
  vento: number;
  cidade: string;
  icone: string;
  timestamp: number;
  isMock: boolean;
}

export const WeatherWidget: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWeather = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getWeather();
      setWeather(data);
    } catch (err) {
      console.error(err);
      setError('Clima temporariamente indisponível');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather();
  }, []);

  const getWeatherIcon = (icone: string) => {
    const code = icone.substring(0, 2);
    switch (code) {
      case '01':
        return <Sun className="h-10 w-10 text-amber-500 animate-spin-slow" />;
      case '02':
      case '03':
      case '04':
        return <Cloud className="h-10 w-10 text-zinc-400" />;
      case '09':
      case '10':
        return <CloudRain className="h-10 w-10 text-blue-400" />;
      case '11':
        return <CloudLightning className="h-10 w-10 text-yellow-500" />;
      case '13':
        return <CloudSnow className="h-10 w-10 text-sky-200" />;
      default:
        return <Sun className="h-10 w-10 text-amber-500" />;
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white/70 dark:bg-zinc-950/70 p-5 shadow-sm backdrop-blur-md animate-pulse">
        <div className="h-5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded mb-4"></div>
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-zinc-200 dark:bg-zinc-800 rounded-full"></div>
          <div className="flex-1 space-y-2">
            <div className="h-8 w-16 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
            <div className="h-4 w-32 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !weather) {
    return (
      <div className="rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-white/70 dark:bg-zinc-950/70 p-5 shadow-sm backdrop-blur-md text-center">
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-2">{error || 'Sem dados'}</p>
        <button
          onClick={fetchWeather}
          className="inline-flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 font-semibold"
        >
          <RefreshCw className="h-3 w-3" /> Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-100 dark:border-zinc-800 bg-gradient-to-br from-white/80 to-zinc-50/80 dark:from-zinc-900/80 dark:to-zinc-950/80 p-5 shadow-sm backdrop-blur-md">
      <div className="flex justify-between items-start">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
            Tempo em {weather.cidade}
          </span>
          <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200">Minas Gerais</h4>
        </div>
        <button 
          onClick={fetchWeather} 
          title="Atualizar clima"
          className="text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="my-4 flex items-center gap-4">
        {getWeatherIcon(weather.icone)}
        <div>
          <div className="flex items-start">
            <span className="text-4xl font-extrabold text-zinc-900 dark:text-white tracking-tighter">
              {weather.temp}
            </span>
            <span className="text-lg font-bold text-blue-600">°C</span>
          </div>
          <span className="text-xs text-zinc-500 dark:text-zinc-400 capitalize">
            {weather.descricao}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 text-zinc-600 dark:text-zinc-400">
        <div className="flex items-center gap-2">
          <Droplets className="h-4 w-4 text-blue-500" />
          <div className="text-xs">
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase font-semibold">Umidade</p>
            <p className="font-bold text-zinc-800 dark:text-zinc-200">{weather.umidade}%</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Wind className="h-4 w-4 text-teal-500" />
          <div className="text-xs">
            <p className="text-[10px] text-zinc-400 dark:text-zinc-500 uppercase font-semibold">Vento</p>
            <p className="font-bold text-zinc-800 dark:text-zinc-200">{weather.vento} km/h</p>
          </div>
        </div>
      </div>

      <div className="mt-3 flex justify-between items-center text-[9px] text-zinc-400 dark:text-zinc-500">
        <span>Min: {weather.tempMin}°C • Max: {weather.tempMax}°C</span>
      </div>
    </div>
  );
};
