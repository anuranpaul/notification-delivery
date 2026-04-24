import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DeadLetter } from '../database/entities/dead-letter.entity.js';
import { Notification } from '../database/entities/notification.entity.js';
import { DlqService } from './dlq.service.js';

/**
 * Dead Letter Queue module — manages permanently failed notifications.
 *
 * ≈ Spring Boot: A @Configuration with repository and service beans.
 */
@Module({
  imports: [TypeOrmModule.forFeature([DeadLetter, Notification])],
  providers: [DlqService],
  exports: [DlqService],
})
export class DlqModule {}
