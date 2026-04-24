import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
} from 'typeorm';
import { Channel } from '../../common/enums/channel.enum.js';
import { DeliveryStatus } from '../../common/enums/delivery-status.enum.js';
import { Priority } from '../../common/enums/priority.enum.js';
import { DeliveryLog } from './delivery-log.entity.js';

/**
 * Core notification entity — represents a single notification request.
 *
 * ≈ Spring Boot: A @Entity class with @Table annotations.
 * TypeORM entities use decorators very similarly to JPA/Hibernate.
 *
 * Key differences from JPA:
 * - @PrimaryGeneratedColumn('uuid') instead of @Id + @GeneratedValue
 * - @Column({ type: 'jsonb' }) for PostgreSQL-specific types
 * - No @Transactional — use EntityManager.transaction() or QueryRunner
 */
@Entity('notifications')
export class Notification {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'user_id', type: 'varchar', length: 255 })
  userId!: string;

  @Column({ type: 'enum', enum: Channel })
  channel!: Channel;

  @Column({ type: 'enum', enum: Priority, default: Priority.NORMAL })
  priority!: Priority;

  @Index()
  @Column({ type: 'enum', enum: DeliveryStatus, default: DeliveryStatus.QUEUED })
  status!: DeliveryStatus;

  @Column({ name: 'template_id', type: 'varchar', length: 255, nullable: true })
  templateId?: string;

  @Column({ type: 'jsonb' })
  payload!: Record<string, unknown>;

  @OneToMany(() => DeliveryLog, (log) => log.notification)
  deliveryLogs!: DeliveryLog[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
