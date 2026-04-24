/**
 * Standardized API response wrapper.
 *
 * ≈ Spring Boot: ResponseEntity<ApiResponse<T>> or a custom ResponseWrapper.
 * In NestJS, you can return plain objects from controllers and they get
 * serialized to JSON automatically. This wrapper adds consistency.
 */
export class ApiResponseDto<T> {
  success!: boolean;
  data?: T;
  message?: string;
  timestamp!: string;

  static ok<T>(data: T, message?: string): ApiResponseDto<T> {
    const response = new ApiResponseDto<T>();
    response.success = true;
    response.data = data;
    response.message = message;
    response.timestamp = new Date().toISOString();
    return response;
  }

  static error(message: string): ApiResponseDto<null> {
    const response = new ApiResponseDto<null>();
    response.success = false;
    response.message = message;
    response.timestamp = new Date().toISOString();
    return response;
  }
}
