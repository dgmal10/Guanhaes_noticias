import { Injectable } from '@nestjs/common';
import { RedisService } from '../common/redis.service';

@Injectable()
export class WeatherService {
  private readonly cityId = '3448903'; // ID de Guanhães, MG no OpenWeatherMap
  private readonly redisKey = 'weather:current';
  private readonly cacheTtl = 1800; // 30 minutos em segundos

  constructor(private readonly redisService: RedisService) {}

  async getCurrentWeather() {
    // 1. Tenta buscar do cache do Redis
    const cached = await this.redisService.get(this.redisKey);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch (e) {
        // Ignora erro de parse e segue
      }
    }

    const apiKey = process.env.OPENWEATHER_API_KEY;

    // 2. Se a API key estiver presente, consome a API do OpenWeatherMap
    if (apiKey && apiKey.trim() !== '') {
      try {
        const url = `https://api.openweathermap.org/data/2.5/weather?id=${this.cityId}&appid=${apiKey}&units=metric&lang=pt_br`;
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          const weatherResult = {
            temp: Math.round(data.main.temp),
            tempMin: Math.round(data.main.temp_min),
            tempMax: Math.round(data.main.temp_max),
            descricao: data.weather[0]?.description || 'parcialmente nublado',
            umidade: data.main.humidity,
            vento: Math.round(data.wind.speed * 3.6), // Convert m/s to km/h
            cidade: 'Guanhães',
            icone: data.weather[0]?.icon || '02d',
            timestamp: Date.now(),
            isMock: false,
          };

          // Salva no cache do Redis
          await this.redisService.set(this.redisKey, JSON.stringify(weatherResult), this.cacheTtl);
          return weatherResult;
        }
      } catch (err) {
        console.warn('Erro ao obter clima do OpenWeatherMap, gerando mock:', err.message);
      }
    }

    // 3. Fallback: Dados simulados realistas para Guanhães, MG
    const mockData = this.generateMockWeather();
    
    // Salva no cache para não regenerar em toda requisição durante o TTL
    await this.redisService.set(this.redisKey, JSON.stringify(mockData), this.cacheTtl);
    return mockData;
  }

  private generateMockWeather() {
    const hours = new Date().getHours();
    let temp = 24;
    let desc = 'Sol entre poucas nuvens';
    let icon = '02d'; // icone de sol com nuvem dia
    
    if (hours >= 18 || hours < 6) {
      temp = 19;
      desc = 'Céu limpo';
      icon = '01n'; // icone de noite limpa
    } else if (hours >= 11 && hours <= 15) {
      temp = 28;
      desc = 'Ensolarado';
      icon = '01d'; // icone de sol dia
    }

    return {
      temp,
      tempMin: temp - 4,
      tempMax: temp + 3,
      descricao: desc,
      umidade: 65,
      vento: 12, // 12 km/h
      cidade: 'Guanhães',
      icone: icon,
      timestamp: Date.now(),
      isMock: true,
    };
  }
}
