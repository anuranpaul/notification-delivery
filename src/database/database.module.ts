import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Notification } from './entities/notification.entity.js';
import { DeliveryLog } from './entities/delivery-log.entity.js';
import { DeadLetter } from './entities/dead-letter.entity.js';
import { UserPreference } from './entities/user-preference.entity.js';

/**
 * Database module — TypeORM configuration with PostgreSQL.
 *
 * ≈ Spring Boot: @EnableJpaRepositories + application.yml datasource config.
 * TypeORM.forRootAsync() is like Spring's DataSource @Bean that reads
 * from application properties.
 *
 * Key differences from Spring Data JPA:
 * - No auto-scanning for entities — you must list them in `entities: [...]`
 * - No @Repository annotation — use @InjectRepository(Entity) in services
 * - `synchronize: true` in dev = Hibernate's `ddl-auto: update` (NEVER in prod)
 */
@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        entities: [Notification, DeliveryLog, DeadLetter, UserPreference],
        /**
         * synchronize: true auto-creates tables from entities.
         * ≈ Hibernate ddl-auto: update
         * ⚠️ NEVER use in production — use migrations instead.
         */
        synchronize: config.get<string>('NODE_ENV') !== 'production',
        logging: config.get<string>('NODE_ENV') === 'development',
      }),
    }),
  ],
})
export class DatabaseModule {}
