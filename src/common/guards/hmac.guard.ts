import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac } from 'crypto';
import type { Request } from 'express';

/**
 * HMAC signature verification guard for webhook endpoints.
 *
 * Verifies the `X-Signature` header against an HMAC-SHA256 digest
 * of the request body, using a shared secret.
 *
 * ≈ Spring Boot: HandlerInterceptor.preHandle() or a custom Filter.
 * NestJS Guards are the idiomatic way to handle request-level auth.
 * They run BEFORE the route handler (like Spring's @PreAuthorize).
 *
 * Usage:
 * ```typescript
 * @UseGuards(HmacGuard)
 * @Post('delivery')
 * handleDeliveryReceipt(@Body() body: any) { ... }
 * ```
 */
@Injectable()
export class HmacGuard implements CanActivate {
  private readonly logger = new Logger(HmacGuard.name);

  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const signature = request.headers['x-signature'] as string | undefined;

    if (!signature) {
      this.logger.warn('Webhook request missing X-Signature header');
      throw new UnauthorizedException('Missing HMAC signature');
    }

    const secret = this.configService.get<string>('WEBHOOK_HMAC_SECRET');
    if (!secret) {
      this.logger.error('WEBHOOK_HMAC_SECRET not configured');
      throw new UnauthorizedException('Webhook secret not configured');
    }

    const expectedSignature = createHmac('sha256', secret)
      .update(JSON.stringify(request.body))
      .digest('hex');

    if (signature !== expectedSignature) {
      this.logger.warn('Invalid HMAC signature on webhook request');
      throw new UnauthorizedException('Invalid HMAC signature');
    }

    return true;
  }
}
