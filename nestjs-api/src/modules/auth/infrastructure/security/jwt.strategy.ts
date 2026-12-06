import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../../../users/application/services/users.service.js';
import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';
import { UserNotFoundException } from '../../../users/domain/exceptions/user-not-found.exception.js';

interface JwtPayload {
  sub: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  nombre: string;
  role: UserRole;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService, private readonly users: UsersService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      algorithms: ['HS256'],
      issuer: 'users-management-api',
      audience: 'users-management-clients',
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    if (!payload?.sub) throw new UnauthorizedException('Token inválido.');
    let user: Awaited<ReturnType<UsersService['findById']>>;
    try {
      user = await this.users.findById(payload.sub);
    } catch (error) {
      if (error instanceof UserNotFoundException) {
        throw new UnauthorizedException('El usuario del token ya no existe.');
      }
      throw error;
    }
    if (!user.isActive) throw new UnauthorizedException('El usuario está inactivo.');

    // Load current role from the database on every request, rather than trusting JWT role claims.
    return { id: user.id, email: user.email, nombre: user.nombre, role: user.role };
  }
}
