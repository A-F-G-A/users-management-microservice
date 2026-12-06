import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule, type JwtSignOptions } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './presentation/controllers/auth.controller.js';
import { AuthService } from './application/services/auth.service.js';
import { AUTH_USE_CASES } from './application/ports/input/auth.use-cases.js';
import { JwtStrategy } from './infrastructure/security/jwt.strategy.js';
import { AuthRateLimitGuard } from './infrastructure/security/auth-rate-limit.guard.js';

@Module({
  imports: [
    UsersModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: {
          algorithm: 'HS256',
          expiresIn: config.get<string>('JWT_EXPIRES_IN', '15m') as JwtSignOptions['expiresIn'],
          issuer: 'users-management-api',
          audience: 'users-management-clients',
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, { provide: AUTH_USE_CASES, useExisting: AuthService }, JwtStrategy, AuthRateLimitGuard],
  exports: [JwtModule, AUTH_USE_CASES],
})
export class AuthModule {}
