import { Channel } from '../enums/channel.enum.js';
import { Priority } from '../enums/priority.enum.js';

/**
 * Shape of the data stored in a Bull job.
 *
 * This is what gets serialized to Redis when we publish a job,
 * and deserialized when the dispatcher processor picks it up.
 *
 * ≈ Spring Boot: This would be a Message<NotificationPayload> in
 * a Spring AMQP or Kafka setup. Bull serializes this to JSON in Redis.
 *
 * @important All fields must be JSON-serializable (no Date objects,
 * class instances, or circular references).
 */
export interface NotificationJobPayload {
  /** UUIDv4 generated at the API layer */
  readonly notificationId: string;

  /** Target user identifier */
  readonly userId: string;

  /** Which channel to deliver through */
  readonly channel: Channel;

  /** Job priority level */
  readonly priority: Priority;

  /** Optional template identifier for pre-built notification templates */
  readonly templateId?: string;

  /** The actual notification content */
  readonly payload: NotificationContent;

  /** ISO 8601 timestamp of when the notification was created */
  readonly createdAt: string;
}

/**
 * The content portion of a notification.
 */
export interface NotificationContent {
  /** Notification title (used in push notifications and email subjects) */
  readonly title: string;

  /** Notification body text */
  readonly body: string;

  /** Optional additional data (e.g., deep link URL, custom fields) */
  readonly metadata?: Record<string, unknown>;
}
