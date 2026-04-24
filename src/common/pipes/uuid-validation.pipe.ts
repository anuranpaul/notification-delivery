import {
  PipeTransform,
  Injectable,
  BadRequestException,
} from '@nestjs/common';

/**
 * Validates that a route parameter is a valid UUID v4.
 *
 * ≈ Spring Boot: A custom ConstraintValidator or @PathVariable with
 * regex pattern in @RequestMapping. NestJS pipes transform or validate
 * individual parameters before they reach the controller.
 *
 * Usage:
 * ```typescript
 * @Get(':id')
 * findOne(@Param('id', UuidValidationPipe) id: string) { ... }
 * ```
 */
@Injectable()
export class UuidValidationPipe implements PipeTransform<string> {
  private static readonly UUID_V4_REGEX =
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

  transform(value: string): string {
    if (!UuidValidationPipe.UUID_V4_REGEX.test(value)) {
      throw new BadRequestException(
        `"${value}" is not a valid UUID v4`,
      );
    }
    return value;
  }
}
