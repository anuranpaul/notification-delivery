import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeliveryLog } from '../database/entities/delivery-log.entity.js';
import { Notification } from '../database/entities/notification.entity.js';
import { WebhookController } from './webhook.controller.js';
import { WebhookService } from './webhook.service.js';
import { HmacGuard } from '../common/guards/hmac.guard.js';

/**
 * Webhook module — delivery receipt processing.
 *
 * ≈ Spring Boot: @Configuration for the webhook listener endpoint.
 *
 * @important HmacGuard is registered as a provider here because NestJS
 * needs to resolve its ConfigService dependency via DI. Guards are
 * NOT auto-detected like Spring beans.
 */
@Module({
  imports: [TypeOrmModule.forFeature([DeliveryLog, Notification])],
  controllers: [WebhookController],
  providers: [WebhookService, HmacGuard],
})
export class WebhookModule {}
