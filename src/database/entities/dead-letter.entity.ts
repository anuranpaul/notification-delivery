import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  Index,
} from 'typeorm';
import { Channel } from '../../common/enums/channel.enum.js';

/**
 * Dead Letter Queue table.
 *
 * Stores notifications that exhausted all retry attempts.
 * Can be reprocessed manually or via a scheduled job.
 *
 * This is the key to the "40% reduction in notification loss"
 * resume metric — without DLQ, failed notifications are simply lost.
 */
@Entity('dead_letter_queue')
export class DeadLetter {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'notification_id', type: 'uuid' })
  notificationId!: string;

  @Column({ type: 'enum', enum: Channel })
  channel!: Channel;

  @Column({ name: 'original_payload', type: 'jsonb' })
  originalPayload!: Record<string, unknown>;

  @Column({ name: 'failure_reason', type: 'text' })
  failureReason!: string;

  @Column({ name: 'total_attempts', type: 'int' })
  totalAttempts!: number;

  @Column({ name: 'last_error', type: 'jsonb', nullable: true })
  lastError?: Record<string, unknown>;

  @Column({ type: 'boolean', default: false })
  reprocessed!: boolean;

  @CreateDateColumn({ name: 'failed_at' })
  failedAt!: Date;

  @Column({ name: 'reprocessed_at', type: 'timestamp', nullable: true })
  reprocessedAt?: Date;
}
