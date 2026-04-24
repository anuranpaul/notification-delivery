import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { DeadLetter } from '../database/entities/dead-letter.entity.js';
import { Notification } from '../database/entities/notification.entity.js';
import { DeliveryStatus } from '../common/enums/delivery-status.enum.js';
import type { NotificationJobPayload } from '../common/interfaces/notification-job.interface.js';

/**
 * Dead Letter Queue service — records permanently failed notifications.
 *
 * When a Bull job exhausts all retry attempts, this service persists
 * the failure details to PostgreSQL for later analysis and reprocessing.
 *
 * This is the key component for the "40% reduction in notification loss"
 * resume metric. Without DLQ, exhausted jobs are simply lost.
 *
 * ≈ Spring Boot: @Service with @Transactional for the recordFailure method.
 * In NestJS, we use EntityManager.transaction() when we need atomicity.
 */
@Injectable()
export class DlqService {
  private readonly logger = new Logger(DlqService.name);

  constructor(
    @InjectRepository(DeadLetter)
    private readonly dlqRepo: Repository<DeadLetter>,

    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  /**
   * Record a permanently failed notification in the DLQ table
   * and update the notification status to DLQ.
   *
   * @param job - The failed job payload
   * @param failureReason - Human-readable failure description
   * @param totalAttempts - Number of attempts made before exhaustion
   * @param lastError - Serialized error object from the last attempt
   */
  async recordFailure(
    job: NotificationJobPayload,
    failureReason: string,
    totalAttempts: number,
    lastError?: Record<string, unknown>,
  ): Promise<void> {
    this.logger.warn(
      `Recording DLQ entry for notification ${job.notificationId} ` +
      `(channel: ${job.channel}, attempts: ${totalAttempts})`,
    );

    // Write to DLQ table
    const dlqEntry = this.dlqRepo.create({
      notificationId: job.notificationId,
      channel: job.channel,
      originalPayload: job as unknown as Record<string, unknown>,
      failureReason,
      totalAttempts,
      lastError,
      reprocessed: false,
    });
    await this.dlqRepo.save(dlqEntry);

    // Update notification status to DLQ
    await this.notificationRepo.update(job.notificationId, {
      status: DeliveryStatus.DLQ,
    });

    this.logger.warn(
      `Notification ${job.notificationId} moved to DLQ after ${totalAttempts} attempts`,
    );
  }
}
