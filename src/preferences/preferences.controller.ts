import {
  Controller,
  Get,
  Put,
  Param,
  Body,
} from '@nestjs/common';
import { PreferencesService } from './preferences.service.js';
import { UpdatePreferencesDto } from '../common/dto/update-preferences.dto.js';
import { ApiResponseDto } from '../common/dto/api-response.dto.js';

/**
 * Preferences controller — REST API for user notification settings.
 *
 * Endpoints:
 *   GET  /users/:userId/preferences  → Get current preferences
 *   PUT  /users/:userId/preferences  → Update preferences
 *
 * ≈ Spring Boot: @RestController with @RequestMapping("/users")
 */
@Controller('users')
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  /**
   * Get user notification preferences.
   * Creates default preferences if none exist.
   */
  @Get(':userId/preferences')
  async getPreferences(@Param('userId') userId: string) {
    const prefs = await this.preferencesService.getOrCreate(userId);
    return ApiResponseDto.ok(prefs);
  }

  /**
   * Update user notification preferences (partial update).
   */
  @Put(':userId/preferences')
  async updatePreferences(
    @Param('userId') userId: string,
    @Body() dto: UpdatePreferencesDto,
  ) {
    const prefs = await this.preferencesService.update(userId, dto);
    return ApiResponseDto.ok(prefs, 'Preferences updated successfully');
  }
}
