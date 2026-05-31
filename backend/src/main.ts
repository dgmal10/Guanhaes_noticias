import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import * as express from 'express';
import { join } from 'path';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Segurança: Configuração de headers HTTP via Helmet
  app.use(helmet({
    contentSecurityPolicy: false, // Desabilitado no backend para não quebrar uploads/visualizações rápidas se for no mesmo domínio
  }));

  // CORS: Restringir acesso ao frontend configurado ou permitir localhost em dev
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
  app.enableCors({
    origin: [frontendUrl, 'http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
  });

  // Validação: Pipe global com validação estrita e transformação de tipos automática
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true,
    forbidNonWhitelisted: true,
  }));

  // Servir arquivos estáticos para uploads locais se o Cloudflare R2 não estiver configurado
  app.use('/uploads', express.static(join(__dirname, '..', 'uploads')));

  const port = process.env.PORT || 3000;
  await app.listen(port);
  console.log(`Servidor rodando na porta ${port}`);
}
bootstrap();
