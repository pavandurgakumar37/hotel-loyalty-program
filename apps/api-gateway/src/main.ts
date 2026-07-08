import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { IoAdapter } from '@nestjs/platform-socket.io';

import { getEnvironment } from '@hotel-loyalty/shared/config';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const env = getEnvironment();
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: true,
    credentials: true
  });
  app.useWebSocketAdapter(new IoAdapter(app));

  await app.listen(env.apiGatewayPort, '0.0.0.0');
  console.log(`API gateway listening on http://localhost:${env.apiGatewayPort}/graphql`);
}

void bootstrap();
