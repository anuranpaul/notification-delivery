/**
 * Injection tokens for channel worker strategy pattern.
 *
 * ≈ Spring Boot: @Qualifier("emailWorker")
 * In NestJS, we use string tokens with @Inject(EMAIL_WORKER_TOKEN).
 *
 * These tokens are registered in ChannelsModule.providers and used
 * by ChannelRegistryService to resolve the correct worker.
 */
export const EMAIL_WORKER_TOKEN = 'EMAIL_WORKER';
export const SMS_WORKER_TOKEN = 'SMS_WORKER';
export const PUSH_WORKER_TOKEN = 'PUSH_WORKER';

/**
 * Injection token for the raw Redis client (ioredis).
 * Used by IdempotencyService for SET NX operations.
 */
export const REDIS_CLIENT_TOKEN = 'REDIS_CLIENT';
