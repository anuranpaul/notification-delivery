import { Injectable, Logger } from '@nestjs/common';
import type { IChannelWorker } from '../../common/interfaces/channel-worker.interface.js';
import type { NotificationJobPayload } from '../../common/interfaces/notification-job.interface.js';
import type { DeliveryResult } from '../../common/interfaces/delivery-result.interface.js';
import { Channel } from '../../common/enums/channel.enum.js';
import { DeliveryStatus } from '../../common/enums/delivery-status.enum.js';

/**
 * Email channel worker — sends notifications via email.
 *
 * Uses Nodemailer in production; currently mocked for development.
 * Implements IChannelWorker for the strategy pattern.
 *
 * ≈ Spring Boot: A @Service implementing a Strategy interface,
 * registered with @Qualifier("emailWorker").
 *
 * @important This worker should NEVER throw — catch all provider errors
 * and return a failed DeliveryResult. The dispatcher handles retry logic.
 */
@Injectable()
export class EmailWorker implements IChannelWorker {
  private readonly logger = new Logger(EmailWorker.name);

  /**
   * Send an email notification.
   *
   * TODO: Replace mock with Nodemailer integration in Phase 2 implementation.
   *
   * @param job - Notification job payload from the Bull queue
   * @returns DeliveryResult indicating success or failure
   */
  async send(job: NotificationJobPayload): Promise<DeliveryResult> {
    this.logger.log(
      `Sending email to user ${job.userId}: "${job.payload.title}"`,
    );

    try {
      // TODO: Replace with actual Nodemailer call
      // const transporter = nodemailer.createTransport({ ... });
      // const info = await transporter.sendMail({ ... });
      const mockMessageId = `mock-email-${Date.now()}`;

      this.logger.log(
        `Email sent successfully: ${mockMessageId}`,
      );

      return {
        success: true,
        channel: Channel.EMAIL,
        providerMessageId: mockMessageId,
        providerResponse: { messageId: mockMessageId, accepted: [job.userId] },
        status: DeliveryStatus.DISPATCHED,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown email error';
      this.logger.error(`Email delivery failed for ${job.notificationId}: ${errorMessage}`);

      return {
        success: false,
        channel: Channel.EMAIL,
        errorMessage,
        status: DeliveryStatus.FAILED,
      };
    }
  }
}
