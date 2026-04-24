import { Injectable, Logger, Inject } from '@nestjs/common';
import type Redis from 'ioredis';
import { REDIS_CLIENT_TOKEN } from '../common/constants/channel.constants.js';
import {
  IDEMPOTENCY_KEY_PREFIX,
  IDEMPOTENCY_TTL_SECONDS,
} from '../common/constants/queue.constants.js';

/**
 * Idempotency service — prevents duplicate notification delivery.
 *
 * Uses Redis SET NX (set-if-not-exists) with a TTL to ensure each
 * (notificationId, channel) pair is processed at most once within
 * the TTL window.
 *
 * ≈ Spring Boot: You'd build this with RedisTemplate.opsForValue().setIfAbsent()
 * or use Spring's @Cacheable with a custom key generator.
 *
 * Key format: `dedup:{notificationId}:{channel}`
 * TTL: 24 hours
 *
 * @important This is a critical safety net — even if Bull retries a job,
 * the idempotency check ensures we don't send duplicate notifications.
 */
@Injectable()
export class IdempotencyService {
  private readonly logger = new Logger(IdempotencyService.name);

  constructor(
    @Inject(REDIS_CLIENT_TOKEN)
    private readonly redis: Redis,
  ) {}

  /**
   * Build the dedup key for a notification + channel pair.
   */
  private buildKey(notificationId: string, channel: string): string {
    return `${IDEMPOTENCY_KEY_PREFIX}:${notificationId}:${channel}`;
  }

  /**
   * Check if a notification has already been processed for a given channel.
   *
   * @param notificationId - UUID of the notification
   * @param channel - Channel being delivered to
   * @returns true if already processed (should skip), false if new
   */
  async isProcessed(notificationId: string, channel: string): Promise<boolean> {
    const key = this.buildKey(notificationId, channel);
    const exists = await this.redis.exists(key);
    if (exists) {
      this.logger.warn(
        `Duplicate detected: ${notificationId} already processed for ${channel}`,
      );
    }
    return exists === 1;
  }

  /**
   * Mark a notification as processed for a given channel.
   *
   * Uses SET NX (set-if-not-exists) to avoid race conditions.
   * The TTL ensures keys are cleaned up automatically.
   *
   * @param notificationId - UUID of the notification
   * @param channel - Channel that was delivered to
   * @returns true if marked successfully, false if already existed
   */
  async markProcessed(notificationId: string, channel: string): Promise<boolean> {
    const key = this.buildKey(notificationId, channel);
    // SET key value EX ttl NX — atomic set-if-not-exists with expiry
    const result = await this.redis.set(
      key,
      '1',
      'EX',
      IDEMPOTENCY_TTL_SECONDS,
      'NX',
    );
    return result === 'OK';
  }
}
