import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import compression from 'compression';
import { Database } from './db/database.js';
import { QueryCountInterceptor } from './common/query-count.interceptor.js';

// Shared by main.ts and the e2e tests, so the tests run the app exactly as it runs for real
export function configureApp(app: INestApplication) {
  const config = app.get(ConfigService);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalInterceptors(
    new QueryCountInterceptor(app.get(Database), config.get('LOG_QUERIES') === 'true'),
  );
  app.use(compression({ threshold: 1024 }));
  // The Vue app runs on another port. exposedHeaders lets its code read X-Query-Count.
  app.enableCors({ origin: config.get('WEB_ORIGIN'), exposedHeaders: ['X-Query-Count'] });
}
