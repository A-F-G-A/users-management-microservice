import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { UserRole } from '../../domain/enums/user-role.enum.js';
import { ROLE_REPOSITORY, type RoleRepositoryPort, type RoleRecord } from '../ports/output/role.repository.port.js';
import type { RolesUseCases } from '../ports/input/roles.use-cases.js';

@Injectable()
export class RolesService implements RolesUseCases {
  constructor(
    @Inject(ROLE_REPOSITORY)
    private readonly repository: RoleRepositoryPort,
  ) {}

  async ensureDefaults(): Promise<void> {
    const defaults: Array<[UserRole, string]> = [
      [UserRole.ADMIN, 'Administrador del sistema'],
      [UserRole.USER, 'Usuario estándar'],
    ];

    for (const [name, description] of defaults) {
      const existing = await this.repository.findByName(name);
      if (!existing) {
        await this.repository.create({ id: randomUUID(), name, description });
      }
    }
  }

  findAll(): Promise<RoleRecord[]> {
    return this.repository.findAll();
  }
}
