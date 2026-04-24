import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Channel } from '../../common/enums/channel.enum.js';
import { DeliveryStatus } from '../../common/enums/delivery-status.enum.js';
import { Notification } from './notification.entity.js';

/**
 * Records each delivery attempt for a notification.
 *
 * One notification can have multiple delivery log entries (one per retry).
 * This gives full audit trail visibility for debugging and metrics.
 *
 * ≈ Spring Boot: A child @Entity with @ManyToOne back-reference.
 * TypeORM relations work almost identically to JPA.
 */
@Entity('delivery_logs')
export class DeliveryLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'notification_id', type: 'uuid' })
  notificationId!: string;

  @ManyToOne(() => Notification, (notification) => notification.deliveryLogs)
  @JoinColumn({ name: 'notification_id' })
  notification!: Notification;

  @Column({ type: 'enum', enum: Channel })
  channel!: Channel;

  @Column({ type: 'enum', enum: DeliveryStatus })
  status!: DeliveryStatus;

  @Index({ unique: true })
  @Column({ name: 'provider_message_id', type: 'varchar', length: 512, nullable: true })
  providerMessageId?: string;

  @Column({ name: 'provider_response', type: 'jsonb', nullable: true })
  providerResponse?: Record<string, unknown>;

  @Column({ name: 'attempt_number', type: 'int' })
  attemptNumber!: number;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
