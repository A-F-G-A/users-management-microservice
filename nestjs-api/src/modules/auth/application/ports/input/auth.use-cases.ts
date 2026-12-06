import type { User } from '../../../../users/domain/entities/user.entity.js';
import type { UserRole } from '../../../../roles/domain/enums/user-role.enum.js';

export const AUTH_USE_CASES = Symbol('AUTH_USE_CASES');

export interface AuthLoginResult {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: string;
  user: { id: string; nombre: string; email: string; role: UserRole };
}

export interface AuthUseCases {
  register(input: { nombre: string; email: string; password: string }): Promise<User>;
  login(email: string, password: string): Promise<AuthLoginResult>;
}
