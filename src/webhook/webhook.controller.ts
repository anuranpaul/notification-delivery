import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { WebhookService } from './webhook.service.js';
import type { WebhookDeliveryReceipt } from './webhook.service.js';
import { HmacGuard } from '../common/guards/hmac.guard.js';
import { ApiResponseDto } from '../common/dto/api-response.dto.js';

/**
 * Webhook controller — receives delivery receipts from external providers.
 *
 * Protected by HmacGuard to verify the signature on incoming requests.
 *
 * ≈ Spring Boot: @RestController with a @PreAuthorize or custom Filter
 * for HMAC verification.
 *
 * @important This endpoint must be fast (sub-200ms p99) because
 * external providers may timeout on slow webhook receivers.
 */
@Controller('webhooks')
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  /**
   * Receive a delivery receipt from an external provider.
   *
   * The HmacGuard verifies the X-Signature header before this
   * method runs — equivalent to Spring's @PreAuthorize.
   */
  @Post('delivery')
  @UseGuards(HmacGuard)
  @HttpCode(HttpStatus.OK)
  async handleDeliveryReceipt(
    @Body() receipt: WebhookDeliveryReceipt,
  ) {
    const result = await this.webhookService.processReceipt(receipt);
    return ApiResponseDto.ok(result, 'Webhook processed');
  }
}
