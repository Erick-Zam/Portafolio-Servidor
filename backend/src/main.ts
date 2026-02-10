import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // CORS Simplificado y Permisivo para Producción
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Body Size Limit
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    transform: true
  }));

  const configService = app.get(ConfigService);
  const port = configService.get('PORT') || 3000;

  console.log(`[Startup] ENV PORT detected: ${process.env.PORT}`);
  console.log(`[Startup] Application is running on port: ${port}`);
  await app.listen(port, '0.0.0.0');
}
bootstrap();
