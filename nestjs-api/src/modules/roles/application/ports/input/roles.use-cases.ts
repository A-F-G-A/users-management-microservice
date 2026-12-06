import type { RoleRecord } from '../output/role.repository.port.js';

export const ROLES_USE_CASES = Symbol('ROLES_USE_CASES');

export interface RolesUseCases {
  ensureDefaults(): Promise<void>;
  findAll(): Promise<RoleRecord[]>;
}
