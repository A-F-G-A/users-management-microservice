import type { User } from '../../../domain/entities/user.entity.js';
import type { UserRole } from '../../../../roles/domain/enums/user-role.enum.js';

export const USERS_USE_CASES = Symbol('USERS_USE_CASES');

export interface CreateUserInput {
  nombre: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface UpdateUserInput {
  nombre?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  isActive?: boolean;
}

/** Input port for user management and internal authentication/bootstrap operations. */
export interface UsersUseCases {
  create(input: CreateUserInput, forceRole?: UserRole): Promise<User>;
  authenticate(email: string, password: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  findById(id: string): Promise<User>;
  update(id: string, input: UpdateUserInput): Promise<User>;
  delete(id: string): Promise<void>;
  bootstrapAdmin(email: string, password: string): Promise<void>;
}
