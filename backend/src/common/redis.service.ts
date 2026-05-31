import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: RedisClientType;

  async onModuleInit() {
    const host = process.env.REDIS_HOST || 'localhost';
    const port = process.env.REDIS_PORT || 6379;
    const password = process.env.REDIS_PASSWORD;
    
    const url = password 
      ? `redis://:${password}@${host}:${port}`
      : `redis://${host}:${port}`;

    this.client = createClient({
      url,
      socket: {
        reconnectStrategy: (retries) => {
          if (retries > 1) {
            return false;
          }
          return 50;
        }
      }
    });
    
    this.client.on('error', (err) => {
      console.warn('Conexão Redis indisponível ou falhou:', err.message);
    });

    try {
      await this.client.connect();
      console.log('Conectado ao Redis com sucesso!');
    } catch (err) {
      console.warn('Não foi possível conectar ao Redis, executando sem cache/blacklist.');
    }
  }

  async onModuleDestroy() {
    if (this.client && this.client.isOpen) {
      await this.client.disconnect();
    }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (!this.client || !this.client.isOpen) return;
    try {
      if (ttlSeconds) {
        await this.client.set(key, value, { EX: ttlSeconds });
      } else {
        await this.client.set(key, value);
      }
    } catch (err) {
      console.error('Erro ao salvar no Redis:', err);
    }
  }

  async get(key: string): Promise<string | null> {
    if (!this.client || !this.client.isOpen) return null;
    try {
      return await this.client.get(key);
    } catch (err) {
      console.error('Erro ao ler do Redis:', err);
      return null;
    }
  }

  async del(key: string): Promise<void> {
    if (!this.client || !this.client.isOpen) return;
    try {
      await this.client.del(key);
    } catch (err) {
      console.error('Erro ao deletar do Redis:', err);
    }
  }
}
