import { DeliveryStatus } from '../enums/delivery-status.enum.js';
import { Channel } from '../enums/channel.enum.js';

/**
 * Individual delivery attempt detail.
 */
export class DeliveryAttemptDto {
  attemptNumber!: number;
  status!: DeliveryStatus;
  timestamp!: string;
  errorMessage?: string;
}

/**
 * Response DTO for GET /notifications/:id/status.
 *
 * Aggregates the notification record with all delivery log entries
 * to give a complete picture of the notification lifecycle.
 */
export class NotificationStatusDto {
  notificationId!: string;
  userId!: string;
  channel!: Channel;
  status!: DeliveryStatus;
  attempts!: DeliveryAttemptDto[];
  createdAt!: string;
  updatedAt!: string;
}
