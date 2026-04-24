import { HttpException, HttpStatus } from '@nestjs/common';

/**
 * Domain-specific exception for business logic errors.
 *
 * ≈ Spring Boot: A custom RuntimeException extending ResponseStatusException.
 * Use this for domain-level errors like "notification not found" or
 * "user preferences conflict".
 *
 * @example
 * throw new BusinessException('Notification not found', HttpStatus.NOT_FOUND);
 */
export class BusinessException extends HttpException {
  constructor(message: string, status: HttpStatus = HttpStatus.BAD_REQUEST) {
    super(
      {
        success: false,
        message,
        timestamp: new Date().toISOString(),
      },
      status,
    );
  }
}
