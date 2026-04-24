import { Module } from '@nestjs/common';
import { ConfigModule as NestConfigModule } from '@nestjs/config';
import { envValidationSchema } from './env.validation.js';

/**
 * Configuration module — wraps @nestjs/config with Joi validation.
 *
 * ≈ Spring Boot: @Configuration + @PropertySource + @ConfigurationProperties.
 * NestJS ConfigModule reads from .env files and process.env, then validates
 * against a Joi schema.
 *
 * @important This module is registered as `isGlobal: true`, so ConfigService
 * is available in ANY module without explicitly importing ConfigModule.
 * In Spring Boot, @Value and @ConfigurationProperties are always global too.
 */
@Module({
  imports: [
    NestConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env'],
      validationSchema: envValidationSchema,
      validationOptions: {
        abortEarly: false, // Report ALL missing vars, not just the first
      },
    }),
  ],
})
export class ConfigModule {}
