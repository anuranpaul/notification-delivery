import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import { UserPreference } from '../database/entities/user-preference.entity.js';
import { Channel } from '../common/enums/channel.enum.js';
import { UpdatePreferencesDto } from '../common/dto/update-preferences.dto.js';

/**
 * Preferences service — manages user notification settings.
 *
 * Handles CRUD for preferences and provides the canDeliver() check
 * used by the dispatcher before routing to a channel worker.
 *
 * ≈ Spring Boot: @Service with a JpaRepository.
 */
@Injectable()
export class PreferencesService {
  private readonly logger = new Logger(PreferencesService.name);

  constructor(
    @InjectRepository(UserPreference)
    private readonly prefsRepo: Repository<UserPreference>,
  ) {}

  /**
   * Get user preferences, creating defaults if none exist.
   *
   * ≈ Spring Boot: A service method with @Transactional for the upsert.
   * In NestJS, we handle this with a simple findOne + create pattern.
   */
  async getOrCreate(userId: string): Promise<UserPreference> {
    let prefs = await this.prefsRepo.findOne({ where: { userId } });

    if (!prefs) {
      prefs = this.prefsRepo.create({
        userId,
        emailEnabled: true,
        smsEnabled: true,
        pushEnabled: true,
        timezone: 'UTC',
      });
      await this.prefsRepo.save(prefs);
      this.logger.log(`Created default preferences for user ${userId}`);
    }

    return prefs;
  }

  /**
   * Update user preferences (partial update).
   *
   * @param userId - User identifier
   * @param dto - Fields to update
   * @returns Updated preferences
   */
  async update(
    userId: string,
    dto: UpdatePreferencesDto,
  ): Promise<UserPreference> {
    const prefs = await this.getOrCreate(userId);

    // Merge only provided fields
    Object.assign(prefs, dto);
    await this.prefsRepo.save(prefs);

    this.logger.log(`Updated preferences for user ${userId}`);
    return prefs;
  }

  /**
   * Check if a notification can be delivered to a user on a given channel.
   *
   * Checks:
   * 1. Channel opt-out (emailEnabled, smsEnabled, pushEnabled)
   * 2. Quiet hours (if configured)
   *
   * @param userId - Target user
   * @param channel - Delivery channel
   * @returns true if delivery is allowed, false if blocked
   */
  async canDeliver(userId: string, channel: Channel): Promise<boolean> {
    const prefs = await this.getOrCreate(userId);

    // Check channel opt-out
    const channelEnabledMap: Record<Channel, boolean> = {
      [Channel.EMAIL]: prefs.emailEnabled,
      [Channel.SMS]: prefs.smsEnabled,
      [Channel.PUSH]: prefs.pushEnabled,
    };

    if (!channelEnabledMap[channel]) {
      this.logger.log(`User ${userId} has opted out of ${channel}`);
      return false;
    }

    // Check quiet hours
    if (prefs.quietHoursStart && prefs.quietHoursEnd) {
      if (this.isInQuietHours(prefs.quietHoursStart, prefs.quietHoursEnd, prefs.timezone)) {
        this.logger.log(
          `User ${userId} is in quiet hours (${prefs.quietHoursStart}-${prefs.quietHoursEnd} ${prefs.timezone})`,
        );
        return false;
      }
    }

    return true;
  }

  /**
   * Check if the current time falls within quiet hours.
   *
   * Handles overnight quiet hours (e.g., 22:00-08:00).
   *
   * @param start - Quiet hours start (HH:mm)
   * @param end - Quiet hours end (HH:mm)
   * @param timezone - User's timezone
   * @returns true if currently in quiet hours
   */
  private isInQuietHours(start: string, end: string, timezone: string): boolean {
    try {
      const now = new Date();
      const formatter = new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: timezone,
      });

      const currentTime = formatter.format(now);
      const [currentHour, currentMinute] = currentTime.split(':').map(Number);
      const currentMinutes = currentHour * 60 + currentMinute;

      const [startHour, startMinute] = start.split(':').map(Number);
      const startMinutes = startHour * 60 + startMinute;

      const [endHour, endMinute] = end.split(':').map(Number);
      const endMinutes = endHour * 60 + endMinute;

      if (startMinutes <= endMinutes) {
        // Same-day range (e.g., 09:00-17:00)
        return currentMinutes >= startMinutes && currentMinutes < endMinutes;
      } else {
        // Overnight range (e.g., 22:00-08:00)
        return currentMinutes >= startMinutes || currentMinutes < endMinutes;
      }
    } catch {
      this.logger.error(`Invalid timezone: ${timezone}. Allowing delivery.`);
      return false;
    }
  }
}
