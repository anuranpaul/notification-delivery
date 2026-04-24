import { Injectable, Logger } from '@nestjs/common';
import type { IChannelWorker } from '../../common/interfaces/channel-worker.interface.js';
import type { NotificationJobPayload } from '../../common/interfaces/notification-job.interface.js';
import type { DeliveryResult } from '../../common/interfaces/delivery-result.interface.js';
import { Channel } from '../../common/enums/channel.enum.js';
import { DeliveryStatus } from '../../common/enums/delivery-status.enum.js';

/**
 * SMS channel worker — sends notifications via SMS (Twilio).
 *
 * Implements IChannelWorker for the strategy pattern.
 * Currently mocked; will integrate with Twilio SDK.
 *
 * ≈ Spring Boot: @Service("smsWorker") implementing ChannelStrategy.
 */
@Injectable()
export class SmsWorker implements IChannelWorker {
  private readonly logger = new Logger(SmsWorker.name);

  /**
   * Send an SMS notification.
   *
   * TODO: Replace mock with Twilio SDK integration in Phase 2 implementation.
   *
   * @param job - Notification job payload from the Bull queue
   * @returns DeliveryResult indicating success or failure
   */
  async send(job: NotificationJobPayload): Promise<DeliveryResult> {
    this.logger.log(
      `Sending SMS to user ${job.userId}: "${job.payload.title}"`,
    );

    try {
      // TODO: Replace with actual Twilio call
      // const client = twilio(accountSid, authToken);
      // const message = await client.messages.create({ ... });
      const mockSid = `mock-sms-${Date.now()}`;

      this.logger.log(`SMS sent successfully: ${mockSid}`);

      return {
        success: true,
        channel: Channel.SMS,
        providerMessageId: mockSid,
        providerResponse: { sid: mockSid, status: 'sent' },
        status: DeliveryStatus.DISPATCHED,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown SMS error';
      this.logger.error(`SMS delivery failed for ${job.notificationId}: ${errorMessage}`);

      return {
        success: false,
        channel: Channel.SMS,
        errorMessage,
        status: DeliveryStatus.FAILED,
      };
    }
  }
}
