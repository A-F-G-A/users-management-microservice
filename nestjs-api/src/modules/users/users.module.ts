import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserOrmEntity } from './infrastructure/persistence/entities/user.orm-entity.js';
import { TypeOrmUserRepository } from './infrastructure/persistence/repositories/typeorm-user.repository.js';
import { USER_REPOSITORY } from './application/ports/user.repository.port.js';
import { USERS_USE_CASES } from './application/ports/input/users.use-cases.js';
import { PASSWORD_HASHER } from './application/ports/password-hasher.port.js';
import { BcryptPasswordHasher } from './infrastructure/security/bcrypt-password-hasher.js';
import { UsersService } from './application/services/users.service.js';
import { UsersController } from './presentation/controllers/users.controller.js';
import { AdminBootstrapService } from './infrastructure/admin-bootstrap.service.js';
import { RolesModule } from '../roles/roles.module.js';

@Module({
  imports: [TypeOrmModule.forFeature([UserOrmEntity]), RolesModule],
  controllers: [UsersController],
  providers: [
    TypeOrmUserRepository,
    { provide: USER_REPOSITORY, useExisting: TypeOrmUserRepository },
    BcryptPasswordHasher,
    { provide: PASSWORD_HASHER, useExisting: BcryptPasswordHasher },
    UsersService,
    { provide: USERS_USE_CASES, useExisting: UsersService },
    AdminBootstrapService,
  ],
  exports: [UsersService, USERS_USE_CASES],
})
export class UsersModule {}
