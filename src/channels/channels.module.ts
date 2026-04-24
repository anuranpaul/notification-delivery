import { Module } from '@nestjs/common';
import { ChannelRegistryService } from './channel-registry.service.js';
import { EmailWorker } from './email/email.worker.js';
import { SmsWorker } from './sms/sms.worker.js';
import { PushWorker } from './push/push.worker.js';
import {
  EMAIL_WORKER_TOKEN,
  SMS_WORKER_TOKEN,
  PUSH_WORKER_TOKEN,
} from '../common/constants/channel.constants.js';

/**
 * Channels module — registers all channel workers with injection tokens.
 *
 * ≈ Spring Boot: A @Configuration class with multiple @Bean methods,
 * each returning a different ChannelStrategy implementation.
 *
 * The `useClass` pattern is the NestJS equivalent of:
 * ```java
 * @Bean
 * @Qualifier("EMAIL_WORKER")
 * public ChannelStrategy emailWorker() {
 *     return new EmailWorker();
 * }
 * ```
 *
 * @important We export both the individual workers (via tokens) AND
 * the ChannelRegistryService so other modules can use them.
 */
@Module({
  providers: [
    // Register each worker with a string token (≈ @Qualifier in Spring)
    { provide: EMAIL_WORKER_TOKEN, useClass: EmailWorker },
    { provide: SMS_WORKER_TOKEN, useClass: SmsWorker },
    { provide: PUSH_WORKER_TOKEN, useClass: PushWorker },
    // Registry that maps Channel enum → worker instance
    ChannelRegistryService,
  ],
  exports: [ChannelRegistryService],
})
export class ChannelsModule {}
