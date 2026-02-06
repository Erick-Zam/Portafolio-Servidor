import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS: Permitir primero
  app.enableCors({
    origin: true, // Refleja el origen de la petición (Permite todo dinámicamente)
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Security Headers
  app.use(helmet({
    crossOriginResourcePolicy: false, // Desactiva bloqueo de recursos cruzados para imágenes
  }));

  // Rate Limiting
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000, // 15 minutos
      max: 3000, // Aumentado para permitir polling del dashboard (aprox 3 req/seg)
      message: 'Too many requests from this IP, please try again after 15 minutes',
    }),
  );

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true
  }));

  const configService = app.get(ConfigService);
  const port = configService.get('PORT') || 3000;
  await app.listen(port);
}
bootstrap();
