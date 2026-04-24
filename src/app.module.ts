import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigService } from '@nestjs/config';
import { ConfigModule } from './config/config.module.js';
import { DatabaseModule } from './database/database.module.js';
import { NotificationModule } from './notification/notification.module.js';
import { DispatcherModule } from './dispatcher/dispatcher.module.js';
import { ChannelsModule } from './channels/channels.module.js';
import { IdempotencyModule } from './idempotency/idempotency.module.js';
import { DlqModule } from './dlq/dlq.module.js';
import { PreferencesModule } from './preferences/preferences.module.js';
import { WebhookModule } from './webhook/webhook.module.js';

/**
 * Root application module — wires all feature modules together.
 *
 * ≈ Spring Boot: @SpringBootApplication.
 *
 * NestJS does NOT have component scanning. Every module must be
 * explicitly listed in `imports`. This is more verbose than Spring's
 * auto-detection, but gives you full control over the dependency graph.
 *
 * Module loading order doesn't matter — NestJS resolves the dependency
 * graph automatically based on imports/exports declarations.
 */
@Module({
  imports: [
    // Infrastructure
    ConfigModule,
    DatabaseModule,

    // Bull queue — global Redis connection for all queue producers/consumers
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get<string>('REDIS_HOST', 'localhost'),
          port: config.get<number>('REDIS_PORT', 6379),
        },
      }),
    }),

    // Feature modules
    NotificationModule,
    DispatcherModule,
    ChannelsModule,
    IdempotencyModule,
    DlqModule,
    PreferencesModule,
    WebhookModule,
  ],
})
export class AppModule {}
