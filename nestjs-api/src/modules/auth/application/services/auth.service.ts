import { Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { USERS_USE_CASES, type UsersUseCases } from '../../../users/application/ports/input/users.use-cases.js';
import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';
import type { User } from '../../../users/domain/entities/user.entity.js';
import type { AuthUseCases } from '../ports/input/auth.use-cases.js';

@Injectable()
export class AuthService implements AuthUseCases {
  constructor(
    @Inject(USERS_USE_CASES) private readonly users: UsersUseCases,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(input: { nombre: string; email: string; password: string }): Promise<User> {
    // Public registration can only create USER accounts; role is never read from the request.
    return this.users.create(input, UserRole.USER);
  }

  async login(email: string, password: string) {
    const user = await this.users.authenticate(email, password);
    if (!user) throw new UnauthorizedException('Credenciales inválidas.');

    const accessToken = await this.jwt.signAsync({ sub: user.id });
    return {
      accessToken,
      tokenType: 'Bearer' as const,
      expiresIn: this.config.get<string>('JWT_EXPIRES_IN', '15m'),
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        role: user.role,
      },
    };
  }
}
