import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/exceptions/all-exceptions.filter.js';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor.js';

/**
 * Application bootstrap — NestJS entry point.
 *
 * ≈ Spring Boot: public static void main(String[] args) { SpringApplication.run(...) }
 *
 * Global setup done here:
 * 1. ValidationPipe — auto-validates all @Body() DTOs (like Spring's @Valid)
 * 2. AllExceptionsFilter — catches unhandled errors (like @ControllerAdvice)
 * 3. LoggingInterceptor — request/response timing (like Spring AOP)
 *
 * @important The global ValidationPipe with `whitelist: true` strips unknown
 * properties from request bodies. This is a security best practice that
 * Spring Boot does NOT do by default — you'd need @JsonIgnoreProperties.
 */
async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Global validation pipe — validates all incoming DTOs automatically
  // ≈ Spring's @Valid, but applied globally (no need to annotate each @Body)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,          // Strip unknown properties (security)
      forbidNonWhitelisted: true, // Throw if unknown properties sent
      transform: true,           // Auto-transform payloads to DTO instances
      transformOptions: {
        enableImplicitConversion: true, // Auto-convert string → number, etc.
      },
    }),
  );

  // Global exception filter — consistent error responses
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global logging interceptor — request timing
  app.useGlobalInterceptors(new LoggingInterceptor());

  // CORS — enable for development
  app.enableCors();

  const port = process.env.PORT ?? 3000;
  await app.listen(port);

  logger.log(`🚀 Notification Delivery Service running on http://localhost:${port}`);
  logger.log(`Environment: ${process.env.NODE_ENV ?? 'development'}`);
}

bootstrap();
