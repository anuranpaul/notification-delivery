import { Injectable, Logger } from '@nestjs/common';
import type { IChannelWorker } from '../../common/interfaces/channel-worker.interface.js';
import type { NotificationJobPayload } from '../../common/interfaces/notification-job.interface.js';
import type { DeliveryResult } from '../../common/interfaces/delivery-result.interface.js';
import { Channel } from '../../common/enums/channel.enum.js';
import { DeliveryStatus } from '../../common/enums/delivery-status.enum.js';

/**
 * Push notification channel worker — sends via FCM (Firebase Cloud Messaging).
 *
 * Implements IChannelWorker for the strategy pattern.
 * Currently mocked; will integrate with FCM Admin SDK.
 *
 * ≈ Spring Boot: @Service("pushWorker") implementing ChannelStrategy.
 */
@Injectable()
export class PushWorker implements IChannelWorker {
  private readonly logger = new Logger(PushWorker.name);

  /**
   * Send a push notification.
   *
   * TODO: Replace mock with FCM Admin SDK integration in Phase 2 implementation.
   *
   * @param job - Notification job payload from the Bull queue
   * @returns DeliveryResult indicating success or failure
   */
  async send(job: NotificationJobPayload): Promise<DeliveryResult> {
    this.logger.log(
      `Sending push notification to user ${job.userId}: "${job.payload.title}"`,
    );

    try {
      // TODO: Replace with actual FCM call
      // const messaging = admin.messaging();
      // const response = await messaging.send({ ... });
      const mockFcmId = `mock-push-${Date.now()}`;

      this.logger.log(`Push notification sent successfully: ${mockFcmId}`);

      return {
        success: true,
        channel: Channel.PUSH,
        providerMessageId: mockFcmId,
        providerResponse: { messageId: mockFcmId },
        status: DeliveryStatus.DISPATCHED,
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown push error';
      this.logger.error(`Push delivery failed for ${job.notificationId}: ${errorMessage}`);

      return {
        success: false,
        channel: Channel.PUSH,
        errorMessage,
        status: DeliveryStatus.FAILED,
      };
    }
  }
}
