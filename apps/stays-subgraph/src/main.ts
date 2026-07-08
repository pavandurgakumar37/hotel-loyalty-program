import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';

import { getEnvironment } from '@hotel-loyalty/shared/config';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const env = getEnvironment();
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: true,
    credentials: true
  });

  await app.listen(env.staysSubgraphPort, '0.0.0.0');
  console.log(`Stays subgraph listening on http://localhost:${env.staysSubgraphPort}/graphql`);
}

void bootstrap();
