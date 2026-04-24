/**
 * Supported notification delivery channels.
 *
 * Each channel maps to a concrete IChannelWorker implementation
 * registered in the ChannelRegistryService.
 *
 * ≈ Spring Boot: This would be a Java enum used in @RequestBody validation.
 * In NestJS, we pair this with class-validator's @IsEnum() decorator on DTOs.
 */
export enum Channel {
  EMAIL = 'EMAIL',
  SMS = 'SMS',
  PUSH = 'PUSH',
}
