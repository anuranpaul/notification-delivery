import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { DispatcherProcessor } from './dispatcher.processor.js';
import { DispatcherService } from './dispatcher.service.js';
import { ChannelsModule } from '../channels/channels.module.js';
import { IdempotencyModule } from '../idempotency/idempotency.module.js';
import { PreferencesModule } from '../preferences/preferences.module.js';
import { DlqModule } from '../dlq/dlq.module.js';
import { Notification } from '../database/entities/notification.entity.js';
import { DeliveryLog } from '../database/entities/delivery-log.entity.js';
import { QUEUE_NAMES } from '../common/constants/queue.constants.js';

/**
 * Dispatcher module — consumes the Bull queue and routes to channel workers.
 *
 * This is the heart of the system. It imports:
 * - ChannelsModule: Strategy pattern workers
 * - IdempotencyModule: Redis dedup
 * - PreferencesModule: User opt-out and quiet hours
 * - DlqModule: Dead letter queue recording
 *
 * ≈ Spring Boot: A @Configuration class that imports other configs
 * and declares the message listener + orchestrator service.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Notification, DeliveryLog]),
    BullModule.registerQueue({ name: QUEUE_NAMES.NOTIFICATION_DISPATCH }),
    ChannelsModule,
    IdempotencyModule,
    PreferencesModule,
    DlqModule,
  ],
  providers: [DispatcherProcessor, DispatcherService],
})
export class DispatcherModule {}
