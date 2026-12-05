import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { PORT, SERVICE_NAME } from './config';

async function bootstrap(): Promise<void> {
  const app = configureApp(await NestFactory.create(AppModule));
  app.enableShutdownHooks();
  await app.listen(PORT);
  console.log(
    JSON.stringify({ level: 'info', service: SERVICE_NAME, msg: `listening on ${PORT}` }),
  );
}

void bootstrap();
