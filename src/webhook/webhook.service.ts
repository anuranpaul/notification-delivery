import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { DeliveryLog } from '../database/entities/delivery-log.entity.js';
import { Notification } from '../database/entities/notification.entity.js';
import { DeliveryStatus } from '../common/enums/delivery-status.enum.js';

/**
 * Shape of an incoming webhook delivery receipt.
 */
export interface WebhookDeliveryReceipt {
  /** Provider-assigned message ID (matches delivery_log.provider_message_id) */
  providerMessageId: string;
  /** Provider's delivery status string */
  status: string;
  /** ISO 8601 timestamp from the provider */
  timestamp: string;
  /** Optional error details */
  errorCode?: string;
  errorMessage?: string;
}

/**
 * Webhook service — processes delivery receipts from external providers.
 *
 * Receives delivery confirmations (delivered, bounced, failed) from
 * Twilio/SES/FCM via webhook and updates the delivery log + notification status.
 *
 * ≈ Spring Boot: @Service processing webhook payloads, similar to a
 * controller delegate that handles external callbacks.
 */
@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    @InjectRepository(DeliveryLog)
    private readonly deliveryLogRepo: Repository<DeliveryLog>,

    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  /**
   * Map provider status strings to our internal DeliveryStatus enum.
   */
  private mapProviderStatus(providerStatus: string): DeliveryStatus {
    const statusMap: Record<string, DeliveryStatus> = {
      // Twilio
      delivered: DeliveryStatus.DELIVERED,
      sent: DeliveryStatus.DISPATCHED,
      failed: DeliveryStatus.FAILED,
      undelivered: DeliveryStatus.FAILED,
      // SES
      Delivery: DeliveryStatus.DELIVERED,
      Bounce: DeliveryStatus.BOUNCED,
      Complaint: DeliveryStatus.BOUNCED,
      // FCM
      success: DeliveryStatus.DELIVERED,
      // Generic
      bounced: DeliveryStatus.BOUNCED,
    };

    return statusMap[providerStatus] ?? DeliveryStatus.FAILED;
  }

  /**
   * Process a delivery receipt from a webhook.
   *
   * 1. Find the delivery log entry by provider_message_id
   * 2. Update the delivery log status
   * 3. Update the parent notification status
   *
   * @param receipt - Parsed webhook payload
   * @returns Object with processing result
   */
  async processReceipt(
    receipt: WebhookDeliveryReceipt,
  ): Promise<{ processed: boolean; notificationId?: string }> {
    const { providerMessageId, status: providerStatus } = receipt;

    // 1. Find delivery log by provider message ID
    const deliveryLog = await this.deliveryLogRepo.findOne({
      where: { providerMessageId },
    });

    if (!deliveryLog) {
      this.logger.warn(
        `No delivery log found for provider message ID: ${providerMessageId}`,
      );
      return { processed: false };
    }

    // 2. Map and update delivery log status
    const internalStatus = this.mapProviderStatus(providerStatus);
    deliveryLog.status = internalStatus;
    if (receipt.errorMessage) {
      deliveryLog.errorMessage = receipt.errorMessage;
    }
    await this.deliveryLogRepo.save(deliveryLog);

    // 3. Update notification status
    await this.notificationRepo.update(deliveryLog.notificationId, {
      status: internalStatus,
    });

    this.logger.log(
      `Webhook processed: notification ${deliveryLog.notificationId} ` +
      `status updated to ${internalStatus} (provider: ${providerStatus})`,
    );

    return {
      processed: true,
      notificationId: deliveryLog.notificationId,
    };
  }
}
