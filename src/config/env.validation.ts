import * as Joi from 'joi';

/**
 * Joi validation schema for environment variables.
 *
 * ≈ Spring Boot: application.yml with @ConfigurationProperties validation.
 * NestJS ConfigModule can validate env vars at boot time using Joi,
 * preventing the app from starting with misconfigured values.
 *
 * @important If any required env var is missing, the app will fail to start
 * with a clear error message — much better than runtime crashes.
 */
export const envValidationSchema = Joi.object({
  // Application
  NODE_ENV: Joi.string()
    .valid('development', 'production', 'test')
    .default('development'),
  PORT: Joi.number().default(3000),

  // PostgreSQL
  DB_HOST: Joi.string().default('localhost'),
  DB_PORT: Joi.number().default(5432),
  DB_USERNAME: Joi.string().default('notify_user'),
  DB_PASSWORD: Joi.string().default('notify_pass'),
  DB_DATABASE: Joi.string().default('notifications'),

  // Redis
  REDIS_HOST: Joi.string().default('localhost'),
  REDIS_PORT: Joi.number().default(6379),

  // Webhook
  WEBHOOK_HMAC_SECRET: Joi.string().default('dev-webhook-secret'),

  // External SDKs (optional — can be mocked)
  SMTP_HOST: Joi.string().optional(),
  SMTP_PORT: Joi.number().optional(),
  SMTP_USER: Joi.string().optional(),
  SMTP_PASS: Joi.string().optional(),
  TWILIO_ACCOUNT_SID: Joi.string().optional(),
  TWILIO_AUTH_TOKEN: Joi.string().optional(),
  TWILIO_FROM_NUMBER: Joi.string().optional(),
  FCM_PROJECT_ID: Joi.string().optional(),
  FCM_PRIVATE_KEY: Joi.string().optional(),
  FCM_CLIENT_EMAIL: Joi.string().optional(),
});
