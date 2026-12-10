import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // toutes les routes commencent par /api (ex : /api/auth/login).
  // Le proxy Vite (dev) et le reverse proxy (prod) n'ont qu'une règle :
  // "/api/* → backend", tout le reste → frontend.
  app.setGlobalPrefix('api');
  // lecture des cookies entrants (req.cookies)
  app.use(cookieParser());
  // activation du validation Pipe
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
