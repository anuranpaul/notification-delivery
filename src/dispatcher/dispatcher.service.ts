import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { ChannelRegistryService } from '../channels/channel-registry.service.js';
import { IdempotencyService } from '../idempotency/idempotency.service.js';
import { PreferencesService } from '../preferences/preferences.service.js';
import { Notification } from '../database/entities/notification.entity.js';
import { DeliveryLog } from '../database/entities/delivery-log.entity.js';
import { DeliveryStatus } from '../common/enums/delivery-status.enum.js';
import type { NotificationJobPayload } from '../common/interfaces/notification-job.interface.js';
import type { DeliveryResult } from '../common/interfaces/delivery-result.interface.js';

/**
 * Dispatcher service — orchestrates the delivery pipeline.
 *
 * Runs the following checks before dispatching to a channel worker:
 * 1. Idempotency check (Redis dedup)
 * 2. User preference check (opt-out, quiet hours)
 * 3. Route to channel worker via strategy pattern
 * 4. Log delivery result to PostgreSQL
 *
 * ≈ Spring Boot: A @Service that orchestrates multiple other services.
 * This is the "aggregate root" of the dispatch flow.
 */
@Injectable()
export class DispatcherService {
  private readonly logger = new Logger(DispatcherService.name);

  constructor(
    private readonly channelRegistry: ChannelRegistryService,
    private readonly idempotencyService: IdempotencyService,
    private readonly preferencesService: PreferencesService,

    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,

    @InjectRepository(DeliveryLog)
    private readonly deliveryLogRepo: Repository<DeliveryLog>,
  ) {}

  /**
   * Main dispatch flow for a notification job.
   *
   * @param job - Job payload from Bull queue
   * @param attemptNumber - Current retry attempt (1-based)
   * @returns DeliveryResult from the channel worker
   * @throws Error if dispatch should trigger a retry (Bull catches this)
   */
  async dispatch(
    job: NotificationJobPayload,
    attemptNumber: number,
  ): Promise<DeliveryResult> {
    const { notificationId, channel, userId } = job;

    // 1. Idempotency check
    const alreadyProcessed = await this.idempotencyService.isProcessed(
      notificationId,
      channel,
    );
    if (alreadyProcessed) {
      this.logger.warn(
        `Skipping duplicate: ${notificationId} already processed for ${channel}`,
      );
      return {
        success: true,
        channel: job.channel,
        status: DeliveryStatus.DISPATCHED,
        providerMessageId: undefined,
        errorMessage: 'Skipped — duplicate detected',
      };
    }

    // 2. User preference check
    const canDeliver = await this.preferencesService.canDeliver(userId, job.channel);
    if (!canDeliver) {
      this.logger.log(
        `Notification ${notificationId} skipped: user ${userId} opted out or in quiet hours for ${channel}`,
      );
      // Mark as processed to avoid future retries
      await this.idempotencyService.markProcessed(notificationId, channel);
      return {
        success: true,
        channel: job.channel,
        status: DeliveryStatus.DELIVERED, // Treat opt-out as "successfully handled"
        errorMessage: 'Skipped — user opted out or in quiet hours',
      };
    }

    // 3. Update status to DISPATCHED
    await this.notificationRepo.update(notificationId, {
      status: DeliveryStatus.DISPATCHED,
    });

    // 4. Route to channel worker
    const worker = this.channelRegistry.getWorker(job.channel);
    const result = await worker.send(job);

    // 5. Log delivery attempt
    await this.logDeliveryAttempt(job, result, attemptNumber);

    // 6. Mark as processed if successful
    if (result.success) {
      await this.idempotencyService.markProcessed(notificationId, channel);
    } else {
      // Throw to trigger Bull retry
      throw new Error(
        `Delivery failed for ${notificationId} on ${channel}: ${result.errorMessage}`,
      );
    }

    return result;
  }

  /**
   * Persist a delivery attempt to the delivery_log table.
   */
  private async logDeliveryAttempt(
    job: NotificationJobPayload,
    result: DeliveryResult,
    attemptNumber: number,
  ): Promise<void> {
    const log = this.deliveryLogRepo.create({
      notificationId: job.notificationId,
      channel: job.channel,
      status: result.status,
      providerMessageId: result.providerMessageId,
      providerResponse: result.providerResponse,
      attemptNumber,
      errorMessage: result.errorMessage,
    });

    await this.deliveryLogRepo.save(log);
  }
}
