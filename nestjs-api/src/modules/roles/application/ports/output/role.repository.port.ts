import type { UserRole } from '../../../domain/enums/user-role.enum.js';

export const ROLE_REPOSITORY = Symbol('ROLE_REPOSITORY');

export interface RoleRecord {
  id: string;
  name: UserRole;
  description: string;
}

export interface RoleRepositoryPort {
  findByName(name: UserRole): Promise<RoleRecord | null>;
  create(role: RoleRecord): Promise<void>;
  findAll(): Promise<RoleRecord[]>;
}
