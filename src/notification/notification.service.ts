import { Injectable, Logger, HttpStatus } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InjectQueue } from '@nestjs/bull';
import type { Repository } from 'typeorm';
import type { Queue } from 'bull';
import { v4 as uuidv4 } from 'uuid';
import { Notification } from '../database/entities/notification.entity.js';
import { DeliveryLog } from '../database/entities/delivery-log.entity.js';
import { CreateNotificationDto } from '../common/dto/create-notification.dto.js';
import { NotificationStatusDto, DeliveryAttemptDto } from '../common/dto/notification-status.dto.js';
import { QUEUE_NAMES, DEFAULT_JOB_OPTIONS } from '../common/constants/queue.constants.js';
import { DeliveryStatus } from '../common/enums/delivery-status.enum.js';
import { Priority, PRIORITY_TO_BULL } from '../common/enums/priority.enum.js';
import { BusinessException } from '../common/exceptions/business.exception.js';
import type { NotificationJobPayload } from '../common/interfaces/notification-job.interface.js';

/**
 * Notification service — core business logic for ingest and status.
 *
 * ≈ Spring Boot: @Service class injected into the controller.
 * Uses @InjectRepository (like Spring Data JPA's @Autowired Repository)
 * and @InjectQueue (Bull queue producer).
 *
 * @important In NestJS, ALL injectable classes use @Injectable().
 * There's no separate @Service or @Component — everything is a "provider".
 */
@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,

    @InjectRepository(DeliveryLog)
    private readonly deliveryLogRepo: Repository<DeliveryLog>,

    @InjectQueue(QUEUE_NAMES.NOTIFICATION_DISPATCH)
    private readonly dispatchQueue: Queue<NotificationJobPayload>,
  ) {}

  /**
   * Validate, persist, and enqueue a notification.
   *
   * Flow:
   * 1. Generate UUID
   * 2. Persist to DB as QUEUED
   * 3. Publish to Bull queue with priority
   * 4. Return notificationId to caller
   *
   * @param dto - Validated request body
   * @returns Object with notificationId, status, and createdAt
   */
  async enqueue(
    dto: CreateNotificationDto,
  ): Promise<{ notificationId: string; status: string; createdAt: string }> {
    const notificationId = uuidv4();
    const priority = dto.priority ?? Priority.NORMAL;

    // 1. Persist to PostgreSQL
    const notification = this.notificationRepo.create({
      id: notificationId,
      userId: dto.userId,
      channel: dto.channel,
      priority,
      status: DeliveryStatus.QUEUED,
      templateId: dto.templateId,
      payload: dto.payload as unknown as Record<string, unknown>,
    });
    await this.notificationRepo.save(notification);

    // 2. Build job payload (must be JSON-serializable)
    const jobPayload: NotificationJobPayload = {
      notificationId,
      userId: dto.userId,
      channel: dto.channel,
      priority,
      templateId: dto.templateId,
      payload: {
        title: dto.payload.title,
        body: dto.payload.body,
        metadata: dto.payload.metadata,
      },
      createdAt: notification.createdAt.toISOString(),
    };

    // 3. Publish to Bull queue with priority mapping
    await this.dispatchQueue.add(jobPayload, {
      ...DEFAULT_JOB_OPTIONS,
      priority: PRIORITY_TO_BULL[priority],
      jobId: notificationId, // Enables Bull-level dedup
    });

    this.logger.log(
      `Notification ${notificationId} queued for ${dto.channel} delivery (priority: ${priority})`,
    );

    return {
      notificationId,
      status: DeliveryStatus.QUEUED,
      createdAt: notification.createdAt.toISOString(),
    };
  }

  /**
   * Get the delivery status of a notification with all attempt details.
   *
   * ≈ Spring Boot: Service method that aggregates data from multiple repositories.
   *
   * @param notificationId - UUID of the notification
   * @returns Full status including delivery attempt history
   * @throws BusinessException if notification not found
   */
  async getStatus(notificationId: string): Promise<NotificationStatusDto> {
    const notification = await this.notificationRepo.findOne({
      where: { id: notificationId },
    });

    if (!notification) {
      throw new BusinessException(
        `Notification ${notificationId} not found`,
        HttpStatus.NOT_FOUND,
      );
    }

    const deliveryLogs = await this.deliveryLogRepo.find({
      where: { notificationId },
      order: { attemptNumber: 'ASC' },
    });

    const attempts: DeliveryAttemptDto[] = deliveryLogs.map((log) => ({
      attemptNumber: log.attemptNumber,
      status: log.status,
      timestamp: log.createdAt.toISOString(),
      errorMessage: log.errorMessage ?? undefined,
    }));

    const statusDto = new NotificationStatusDto();
    statusDto.notificationId = notification.id;
    statusDto.userId = notification.userId;
    statusDto.channel = notification.channel;
    statusDto.status = notification.status;
    statusDto.attempts = attempts;
    statusDto.createdAt = notification.createdAt.toISOString();
    statusDto.updatedAt = notification.updatedAt.toISOString();

    return statusDto;
  }
}
