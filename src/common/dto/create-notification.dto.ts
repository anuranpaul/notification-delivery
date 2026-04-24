import {
  IsEnum,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Channel } from '../enums/channel.enum.js';
import { Priority } from '../enums/priority.enum.js';

/**
 * Nested payload DTO for the notification content.
 *
 * ≈ Spring Boot: A nested @Valid POJO inside the request body.
 * class-validator + class-transformer handle nested validation
 * when you use @ValidateNested() + @Type().
 */
export class NotificationPayloadDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsNotEmpty()
  body!: string;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}

/**
 * DTO for POST /notifications request body.
 *
 * ≈ Spring Boot: A @RequestBody class with Jakarta Bean Validation annotations.
 * In NestJS, class-validator decorators serve the same purpose, and the
 * global ValidationPipe (set up in main.ts) auto-validates before the
 * controller method runs.
 *
 * @example
 * ```json
 * {
 *   "userId": "user-123",
 *   "channel": "EMAIL",
 *   "priority": "HIGH",
 *   "payload": { "title": "Welcome!", "body": "Thanks for signing up." }
 * }
 * ```
 */
export class CreateNotificationDto {
  @IsString()
  @IsNotEmpty()
  userId!: string;

  @IsEnum(Channel, { message: `channel must be one of: ${Object.values(Channel).join(', ')}` })
  channel!: Channel;

  @IsOptional()
  @IsEnum(Priority, { message: `priority must be one of: ${Object.values(Priority).join(', ')}` })
  priority?: Priority;

  @IsOptional()
  @IsString()
  templateId?: string;

  @ValidateNested()
  @Type(() => NotificationPayloadDto)
  payload!: NotificationPayloadDto;
}
