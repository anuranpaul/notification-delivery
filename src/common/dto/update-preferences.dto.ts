import {
  IsBoolean,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';

/**
 * DTO for PUT /users/:id/preferences.
 *
 * All fields are optional — clients can update only the fields they want.
 *
 * ≈ Spring Boot: You'd use a @RequestBody with @Valid. The PATCH-like
 * partial update pattern is handled by making all fields optional.
 * In Spring, you'd often use Jackson's @JsonInclude(NON_NULL) for this.
 */
export class UpdatePreferencesDto {
  @IsOptional()
  @IsBoolean()
  emailEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  smsEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  pushEnabled?: boolean;

  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'quietHoursStart must be in HH:mm format (e.g., 22:00)',
  })
  quietHoursStart?: string;

  @IsOptional()
  @IsString()
  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/, {
    message: 'quietHoursEnd must be in HH:mm format (e.g., 08:00)',
  })
  quietHoursEnd?: string;

  @IsOptional()
  @IsString()
  timezone?: string;
}
