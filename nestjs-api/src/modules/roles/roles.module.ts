import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RoleOrmEntity } from './infrastructure/persistence/entities/role.orm-entity.js';
import { TypeOrmRoleRepository } from './infrastructure/persistence/repositories/typeorm-role.repository.js';
import { RolesController } from './presentation/controllers/roles.controller.js';
import { RolesService } from './application/services/roles.service.js';
import { ROLE_REPOSITORY } from './application/ports/output/role.repository.port.js';
import { ROLES_USE_CASES } from './application/ports/input/roles.use-cases.js';

@Module({
  imports: [TypeOrmModule.forFeature([RoleOrmEntity])],
  controllers: [RolesController],
  providers: [
    TypeOrmRoleRepository,
    { provide: ROLE_REPOSITORY, useExisting: TypeOrmRoleRepository },
    RolesService,
    { provide: ROLES_USE_CASES, useExisting: RolesService },
  ],
  exports: [RolesService, ROLES_USE_CASES, TypeOrmModule],
})
export class RolesModule {}
