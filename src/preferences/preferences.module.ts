import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserPreference } from '../database/entities/user-preference.entity.js';
import { PreferencesController } from './preferences.controller.js';
import { PreferencesService } from './preferences.service.js';

/**
 * Preferences module — user notification settings management.
 *
 * ≈ Spring Boot: @Configuration + @EnableJpaRepositories for the
 * UserPreference entity.
 *
 * @important PreferencesService is exported because the DispatcherModule
 * needs to import it for the canDeliver() check.
 */
@Module({
  imports: [TypeOrmModule.forFeature([UserPreference])],
  controllers: [PreferencesController],
  providers: [PreferencesService],
  exports: [PreferencesService],
})
export class PreferencesModule {}
