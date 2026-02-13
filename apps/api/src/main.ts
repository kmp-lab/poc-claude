import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { createExpressMiddleware } from '@trpc/server/adapters/express';
import { AppModule } from './app.module';
import { TrpcService } from './trpc/trpc.service';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    }),
  );

  const trpcService = app.get(TrpcService);
  const expressApp = app.getHttpAdapter().getInstance();

  expressApp.use(
    '/trpc',
    createExpressMiddleware({
      router: trpcService.appRouter,
      createContext: trpcService.createContext(),
    }),
  );

  const port = process.env.PORT || 8080;
  await app.listen(port);
  console.log(`API server running on http://localhost:${port}`);
  console.log(`tRPC endpoint: http://localhost:${port}/trpc`);
}

bootstrap();
