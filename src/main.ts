import { NestFactory } from '@nestjs/core';
import { AppModule } from '@app/app.module';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe } from '@nestjs/common';
import * as cookieParser from 'cookie-parser'; // Rule 9
import helmet from 'helmet';
import { HttpExceptionFilter } from '@common/filters/http-exception.filter';
import { ResponseTransformInterceptor } from '@common/interceptors/response-transform.interceptor';
import { LoggingInterceptor } from '@common/interceptors/logging.interceptor';
import { WINSTON_MODULE_NEST_PROVIDER, WINSTON_MODULE_PROVIDER } from 'nest-winston'; // Rule 23, 35

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true, // Buffer logs until Winston is ready
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') ?? 3000;
  const apiPrefix = configService.get<string>('API_PREFIX') ?? '/api/v1';
  const env = configService.get<string>('NODE_ENV') ?? 'development';

  // Use Winston as the application logger (Rule 35)
  app.useLogger(app.get(WINSTON_MODULE_NEST_PROVIDER));

  app.setGlobalPrefix(apiPrefix);

  app.use(helmet());
  app.enableCors({
    origin: true, // Allow all origins for simplicity, configure for production
    credentials: true,
  });
  app.use(cookieParser()); // Rule 9

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Global exception filter (Rule 30)
  app.useGlobalFilters(new HttpExceptionFilter());

  // Global interceptors
  app.useGlobalInterceptors(new ResponseTransformInterceptor());
  app.useGlobalInterceptors(new LoggingInterceptor(app.get(WINSTON_MODULE_PROVIDER))); // Rule 35

  await app.listen(port);
  // Corrected: Use .log() method for NestLoggerService instance
  app.get(WINSTON_MODULE_NEST_PROVIDER).log(`Application running on: ${await app.getUrl()}`); // Rule 29
  app.get(WINSTON_MODULE_NEST_PROVIDER).log(`Environment: ${env}`);
}
bootstrap();
