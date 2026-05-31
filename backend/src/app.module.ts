import { Module, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule, TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import * as net from 'net';
import * as fs from 'fs';
import * as path from 'path';

// Entidades
import { User } from './users/entities/user.entity';
import { Category } from './news/entities/category.entity';
import { News } from './news/entities/news.entity';
import { Ad } from './ads/entities/ad.entity';
import { SiteAccess } from './analytics/entities/site-access.entity';

// Módulos
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { NewsModule } from './news/news.module';
import { AdsModule } from './ads/ads.module';
import { WeatherModule } from './weather/weather.module';
import { FinanceModule } from './finance/finance.module';
import { UploadModule } from './upload/upload.module';
import { AnalyticsModule } from './analytics/analytics.module';

// Serviços para seed
import { UsersService } from './users/users.service';
import { NewsService } from './news/news.service';

// Função auxiliar de checagem de porta TCP para banco de dados Postgres
async function checkPostgresPort(port: number, host: string): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    const cleanup = () => {
      socket.destroy();
    };
    socket.setTimeout(600); // tempo limite rápido de 600ms
    socket.once('connect', () => {
      cleanup();
      resolve(true);
    });
    socket.once('error', () => {
      cleanup();
      resolve(false);
    });
    socket.once('timeout', () => {
      cleanup();
      resolve(false);
    });
    socket.connect(port, host);
  });
}

@Module({
  imports: [
    // Variáveis de ambiente globais
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: path.resolve(__dirname, '..', '..', '.env'),
    }),

    // Conexão do Banco de Dados Dinâmica (Postgres com Fallback SQLite)
    TypeOrmModule.forRootAsync({
      useFactory: async (): Promise<TypeOrmModuleOptions> => {
        const host = process.env.POSTGRES_HOST || 'localhost';
        const port = parseInt(process.env.POSTGRES_PORT || '5432', 10);

        console.log(`Verificando disponibilidade do PostgreSQL em ${host}:${port}...`);
        const isPgAvailable = await checkPostgresPort(port, host);

        if (isPgAvailable) {
          console.log('PORTAL: Conectando ao banco PostgreSQL ativo.');
          return {
            type: 'postgres',
            host,
            port,
            username: process.env.POSTGRES_USER || 'postgres',
            password: process.env.POSTGRES_PASSWORD || 'supersecurepassword123',
            database: process.env.POSTGRES_DB || 'guanhaes_noticias',
            entities: [User, Category, News, Ad, SiteAccess],
            synchronize: true,
          } as any;
        } else {
          console.warn('PORTAL: PostgreSQL offline. Iniciando banco autônomo SQLite fallback local.');
          
          // Garante a existência do diretório database
          const dbDir = path.resolve(__dirname, '..', '..', 'database');
          if (!fs.existsSync(dbDir)) {
            fs.mkdirSync(dbDir, { recursive: true });
          }

          return {
            type: 'better-sqlite3',
            database: path.join(dbDir, 'guanhaes.db'),
            entities: [User, Category, News, Ad, SiteAccess],
            synchronize: true,
          } as any;
        }
      },
    }),

    // Limitação de requisições (Rate Limiting)
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),

    // Módulos internos
    CommonModule,
    AuthModule,
    UsersModule,
    NewsModule,
    AdsModule,
    WeatherModule,
    FinanceModule,
    UploadModule,
    AnalyticsModule,
  ],
  providers: [
    // Throttler Guard aplicado globalmente
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule implements OnApplicationBootstrap {
  constructor(
    private readonly usersService: UsersService,
    private readonly newsService: NewsService,
  ) {}

  // Semeia dados padrão se o banco estiver vazio
  async onApplicationBootstrap() {
    // 1. Sementes para Categorias Padrão
    try {
      await this.newsService.seedCategories();
    } catch (error) {
      console.warn('Alerta: Não foi possível rodar o seed de categorias.', error.message);
    }

    // 2. Semeia o administrador padrão se não houver usuários
    try {
      const users = await this.usersService.findAll();
      if (users.length === 0) {
        console.log('--------------------------------------------------');
        console.log('Iniciando carga de sementes (Seed - Admin)...');
        await this.usersService.create({
          nome: 'Administrador Portal',
          email: 'admin@guanhaes.com',
          senha: 'adminpassword123',
          role: 'admin',
          ativo: true,
        });
        console.log('ADMINISTRADOR PADRÃO CRIADO:');
        console.log('E-mail: admin@guanhaes.com');
        console.log('Senha: adminpassword123');
        console.log('--------------------------------------------------');
      }
    } catch (error) {
      console.warn('Alerta: Não foi possível rodar o seeder de usuários.', error.message);
    }
  }
}
