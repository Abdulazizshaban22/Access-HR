import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './modules/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.enableCors({ origin: '*'});
  const port = process.env.API_PORT || 3001;
  await app.listen(port as number);
  console.log(`[Axis API] Listening on :${port}`);
}
bootstrap();

// start background worker for minutes
import('./queues/minutes.worker');
