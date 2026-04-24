import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { Notification } from '../database/entities/notification.entity.js';
import { DeliveryLog } from '../database/entities/delivery-log.entity.js';
import { NotificationController } from './notification.controller.js';
import { NotificationService } from './notification.service.js';
import { QUEUE_NAMES } from '../common/constants/queue.constants.js';

/**
 * Notification module — handles API ingest and status queries.
 *
 * ≈ Spring Boot: A @Configuration class that declares @Bean methods
 * for the controller, service, and queue producer.
 *
 * NestJS Module anatomy:
 * - imports: Other modules this module depends on (like Spring's @Import)
 * - controllers: REST controllers (like @ComponentScan for @RestController)
 * - providers: Services/injectables (like @Bean methods)
 * - exports: Providers available to other modules that import this one
 *
 * @important Unlike Spring, if you don't export a provider, other modules
 * CANNOT inject it — even if they import this module.
 */
@Module({
  imports: [
    TypeOrmModule.forFeature([Notification, DeliveryLog]),
    BullModule.registerQueue({ name: QUEUE_NAMES.NOTIFICATION_DISPATCH }),
  ],
  controllers: [NotificationController],
  providers: [NotificationService],
  exports: [NotificationService],
})
export class NotificationModule {}
