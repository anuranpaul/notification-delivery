import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';
import { IdempotencyService } from './idempotency.service.js';
import { REDIS_CLIENT_TOKEN } from '../common/constants/channel.constants.js';

/**
 * Idempotency module — provides Redis-based dedup service.
 *
 * Registers an ioredis client as a custom provider using a factory.
 *
 * ≈ Spring Boot: A @Configuration class with a @Bean method that
 * creates a RedisTemplate. In NestJS, we use `useFactory` which is
 * the equivalent of Spring's @Bean factory methods.
 *
 * @important The Redis client is exported so other modules can reuse it.
 */
@Module({
  providers: [
    {
      provide: REDIS_CLIENT_TOKEN,
      inject: [ConfigService],
      useFactory: (config: ConfigService): Redis => {
        return new Redis({
          host: config.get<string>('REDIS_HOST', 'localhost'),
          port: config.get<number>('REDIS_PORT', 6379),
          maxRetriesPerRequest: 3,
          lazyConnect: true,
        });
      },
    },
    IdempotencyService,
  ],
  exports: [IdempotencyService, REDIS_CLIENT_TOKEN],
})
export class IdempotencyModule {}
