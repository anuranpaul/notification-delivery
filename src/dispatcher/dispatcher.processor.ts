import { Processor, Process, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import type { Job } from 'bull';
import { QUEUE_NAMES } from '../common/constants/queue.constants.js';
import type { NotificationJobPayload } from '../common/interfaces/notification-job.interface.js';
import { DispatcherService } from './dispatcher.service.js';
import { DlqService } from '../dlq/dlq.service.js';

/**
 * Dispatcher processor — Bull queue consumer.
 *
 * ≈ Spring Boot: @RabbitListener or @KafkaListener.
 * In NestJS + Bull, @Processor() registers this class as a queue consumer.
 * The @Process() decorator marks the method that handles each job.
 *
 * Bull automatically:
 * - Pulls jobs from Redis
 * - Tracks attempts
 * - Retries on failure (if the handler throws)
 * - Emits 'failed' events after all attempts are exhausted
 *
 * @important If @Process() throws, Bull retries the job. If it returns
 * successfully, the job is marked as completed. This is why
 * DispatcherService.dispatch() throws on failure.
 */
@Processor(QUEUE_NAMES.NOTIFICATION_DISPATCH)
export class DispatcherProcessor {
  private readonly logger = new Logger(DispatcherProcessor.name);

  constructor(
    private readonly dispatcherService: DispatcherService,
    private readonly dlqService: DlqService,
  ) {}

  /**
   * Process a notification dispatch job.
   *
   * Bull calls this method for each job in the queue.
   * The attempt number comes from job.attemptsMade + 1.
   *
   * @param job - Bull job containing NotificationJobPayload
   */
  @Process()
  async handleDispatch(job: Job<NotificationJobPayload>): Promise<void> {
    const { data } = job;
    const attemptNumber = job.attemptsMade + 1;

    this.logger.log(
      `Processing notification ${data.notificationId} ` +
      `(channel: ${data.channel}, attempt: ${attemptNumber}/${job.opts.attempts ?? '?'})`,
    );

    await this.dispatcherService.dispatch(data, attemptNumber);

    this.logger.log(
      `Notification ${data.notificationId} dispatched successfully`,
    );
  }

  /**
   * Handle permanently failed jobs — move to DLQ.
   *
   * ≈ Spring Boot: @RabbitListener with a dedicated error handler,
   * or a DLQ binding in RabbitMQ.
   *
   * Bull emits 'failed' for every failed attempt, but we only want
   * to record DLQ entries when ALL attempts are exhausted.
   */
  @OnQueueFailed()
  async handleFailure(job: Job<NotificationJobPayload>, error: Error): Promise<void> {
    const maxAttempts = job.opts.attempts ?? 5;
    const currentAttempt = job.attemptsMade;

    this.logger.error(
      `Job ${job.id} failed (attempt ${currentAttempt}/${maxAttempts}): ${error.message}`,
    );

    // Only record to DLQ when all attempts are exhausted
    if (currentAttempt >= maxAttempts) {
      this.logger.error(
        `All ${maxAttempts} attempts exhausted for notification ${job.data.notificationId}. Moving to DLQ.`,
      );

      await this.dlqService.recordFailure(
        job.data,
        error.message,
        currentAttempt,
        {
          name: error.name,
          message: error.message,
          stack: error.stack,
        },
      );
    }
  }
}
