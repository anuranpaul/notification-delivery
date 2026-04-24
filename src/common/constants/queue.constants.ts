import type { JobOptions } from 'bull';

/**
 * Bull queue name constants.
 *
 * Centralizing queue names prevents typo-related bugs.
 * Every reference to a queue name should use these constants.
 */
export const QUEUE_NAMES = {
  /** Main dispatch queue — jobs flow here from the API gateway */
  NOTIFICATION_DISPATCH: 'notification-dispatch',
} as const;

/**
 * Default Bull job options with retry + exponential backoff.
 *
 * ≈ Spring Boot: @Retryable(maxAttempts=5, backoff=@Backoff(delay=2000, multiplier=2))
 * Bull handles this declaratively — no manual retry loop needed.
 *
 * Backoff schedule:
 *   Attempt 1: immediate
 *   Attempt 2: 2s delay
 *   Attempt 3: 4s delay
 *   Attempt 4: 8s delay
 *   Attempt 5: 16s delay
 */
export const DEFAULT_JOB_OPTIONS: JobOptions = {
  attempts: 5,
  backoff: {
    type: 'exponential',
    delay: 2000,
  },
  removeOnComplete: 100, // Keep last 100 completed jobs for debugging
  removeOnFail: false,   // Keep failed jobs for DLQ inspection
};

/**
 * Idempotency key TTL in seconds (24 hours).
 * After this window, the same notification can be reprocessed.
 */
export const IDEMPOTENCY_TTL_SECONDS = 86400; // 24h

/**
 * Redis key prefix for idempotency dedup keys.
 * Full key format: `dedup:{notificationId}:{channel}`
 */
export const IDEMPOTENCY_KEY_PREFIX = 'dedup';
