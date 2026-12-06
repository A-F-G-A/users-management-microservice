import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { envValidationSchema } from './infrastructure/config/env.validation.js';
import { InitialActivitySchema1733500000000 } from './infrastructure/persistence/migrations/1733500000000-InitialActivitySchema.js';
import { HealthController } from './infrastructure/health/health.controller.js';
import { UsersModule } from './modules/users/users.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { RolesModule } from './modules/roles/roles.module.js';
import { CelularesModule } from './modules/celulares/celulares.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
      validationSchema: envValidationSchema,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'mysql' as const,
        host: config.get<string>('DB_HOST'),
        port: config.get<number>('DB_PORT'),
        username: config.get<string>('DB_USERNAME'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_DATABASE'),
        autoLoadEntities: true,
        synchronize: false,
        migrations: [InitialActivitySchema1733500000000],
        migrationsRun: true,
        migrationsTableName: 'typeorm_migrations',
        charset: 'utf8mb4',
        ssl: config.get<boolean>('DB_SSL') ? { rejectUnauthorized: true } : undefined,
        retryAttempts: 5,
        retryDelay: 3000,
        logging: config.get<string>('NODE_ENV') === 'development' ? ['error', 'warn'] : ['error'],
        extra: config.get<boolean>('DB_ALLOW_PUBLIC_KEY_RETRIEVAL')
          ? { allowPublicKeyRetrieval: true }
          : {},
      }),
    }),
    UsersModule,
    RolesModule,
    AuthModule,
    CelularesModule,
  ],
  controllers: [AppController, HealthController],
  providers: [AppService],
})
export class AppModule {}
