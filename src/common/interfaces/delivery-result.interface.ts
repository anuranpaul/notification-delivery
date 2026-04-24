import { Channel } from '../enums/channel.enum.js';
import { DeliveryStatus } from '../enums/delivery-status.enum.js';

/**
 * Return type from channel workers after a delivery attempt.
 *
 * Every IChannelWorker.send() must return this shape, whether the
 * delivery succeeded or failed. The dispatcher uses this to log
 * to the delivery_log table.
 *
 * ≈ Spring Boot: This would be a record or POJO returned from a service method.
 */
export interface DeliveryResult {
  /** Whether the external provider accepted the message */
  readonly success: boolean;

  /** The channel that was used */
  readonly channel: Channel;

  /** Provider-assigned message ID (e.g., Twilio SID, SES MessageId) */
  readonly providerMessageId?: string;

  /** Raw response from the provider SDK (stored as JSONB in delivery_log) */
  readonly providerResponse?: Record<string, unknown>;

  /** Human-readable error message on failure */
  readonly errorMessage?: string;

  /** Mapped delivery status */
  readonly status: DeliveryStatus;
}
