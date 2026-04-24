import { DeliveryResult } from './delivery-result.interface.js';
import { NotificationJobPayload } from './notification-job.interface.js';

/**
 * Strategy pattern contract for channel workers.
 *
 * Each channel (Email, SMS, Push) implements this interface.
 * The ChannelRegistryService maps Channel enum → IChannelWorker,
 * and the dispatcher calls send() on the resolved worker.
 *
 * ≈ Spring Boot: This is like a Strategy interface that you'd inject
 * via @Qualifier or a Map<String, ChannelStrategy>. In NestJS, we
 * use custom injection tokens with @Inject('EMAIL_WORKER') instead.
 *
 * @example
 * ```typescript
 * @Injectable()
 * export class EmailWorker implements IChannelWorker {
 *   async send(job: NotificationJobPayload): Promise<DeliveryResult> {
 *     // Call Nodemailer SDK
 *   }
 * }
 * ```
 */
export interface IChannelWorker {
  /**
   * Send a notification via this channel's external provider.
   *
   * @param job - The notification job payload from the Bull queue
   * @returns DeliveryResult with success/failure details
   * @throws Should NOT throw — catch provider errors and return a failed DeliveryResult
   */
  send(job: NotificationJobPayload): Promise<DeliveryResult>;
}
