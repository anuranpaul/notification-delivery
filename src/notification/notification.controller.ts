import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { NotificationService } from './notification.service.js';
import { CreateNotificationDto } from '../common/dto/create-notification.dto.js';
import { ApiResponseDto } from '../common/dto/api-response.dto.js';
import { UuidValidationPipe } from '../common/pipes/uuid-validation.pipe.js';

/**
 * Notification controller — REST API gateway.
 *
 * ≈ Spring Boot: @RestController with @RequestMapping("/notifications")
 *
 * Endpoints:
 *   POST /notifications         → Validate, enqueue, return 202
 *   GET  /notifications/:id/status → Lookup notification + delivery attempts
 *
 * @important Controller methods should be thin — delegate all logic to the service.
 * This is the same pattern as Spring's Controller → Service → Repository.
 */
@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  /**
   * Accept a notification request, validate, enqueue to Bull, return immediately.
   *
   * Returns 202 Accepted (not 201 Created) because the notification
   * hasn't been delivered yet — it's just queued for async processing.
   *
   * ≈ Spring Boot: @PostMapping + @ResponseStatus(HttpStatus.ACCEPTED)
   */
  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async create(
    @Body() createNotificationDto: CreateNotificationDto,
  ): Promise<ApiResponseDto<{ notificationId: string; status: string; createdAt: string }>> {
    const result = await this.notificationService.enqueue(createNotificationDto);
    return ApiResponseDto.ok(result, 'Notification queued successfully');
  }

  /**
   * Get the current delivery status of a notification.
   *
   * ≈ Spring Boot: @GetMapping("/{id}/status") with @PathVariable
   */
  @Get(':id/status')
  async getStatus(
    @Param('id', UuidValidationPipe) id: string,
  ) {
    const status = await this.notificationService.getStatus(id);
    return ApiResponseDto.ok(status);
  }
}
