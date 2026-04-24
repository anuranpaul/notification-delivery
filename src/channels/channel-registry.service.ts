import { Injectable, Logger } from '@nestjs/common';
import { Inject } from '@nestjs/common';
import type { IChannelWorker } from '../common/interfaces/channel-worker.interface.js';
import { Channel } from '../common/enums/channel.enum.js';
import {
  EMAIL_WORKER_TOKEN,
  SMS_WORKER_TOKEN,
  PUSH_WORKER_TOKEN,
} from '../common/constants/channel.constants.js';

/**
 * Channel registry — maps Channel enum values to worker instances.
 *
 * This is the strategy pattern "context" that resolves the correct
 * worker at runtime based on the channel type.
 *
 * ≈ Spring Boot: You'd typically do this with:
 *   - A Map<String, ChannelStrategy> injected via @Autowired
 *   - Or a factory bean with @Qualifier
 *
 * In NestJS, we use injection tokens (string constants) and @Inject()
 * to get multiple implementations of the same interface.
 *
 * @example
 * const worker = this.channelRegistry.getWorker(Channel.EMAIL);
 * const result = await worker.send(jobPayload);
 */
@Injectable()
export class ChannelRegistryService {
  private readonly logger = new Logger(ChannelRegistryService.name);
  private readonly workers: Map<Channel, IChannelWorker>;

  constructor(
    @Inject(EMAIL_WORKER_TOKEN) emailWorker: IChannelWorker,
    @Inject(SMS_WORKER_TOKEN) smsWorker: IChannelWorker,
    @Inject(PUSH_WORKER_TOKEN) pushWorker: IChannelWorker,
  ) {
    this.workers = new Map<Channel, IChannelWorker>([
      [Channel.EMAIL, emailWorker],
      [Channel.SMS, smsWorker],
      [Channel.PUSH, pushWorker],
    ]);

    this.logger.log(
      `Channel registry initialized with ${this.workers.size} workers: ${[...this.workers.keys()].join(', ')}`,
    );
  }

  /**
   * Resolve the correct channel worker for a given channel type.
   *
   * @param channel - The channel to look up
   * @returns The IChannelWorker instance for that channel
   * @throws Error if no worker registered for the channel
   */
  getWorker(channel: Channel): IChannelWorker {
    const worker = this.workers.get(channel);
    if (!worker) {
      throw new Error(`No worker registered for channel: ${channel}`);
    }
    return worker;
  }
}
