import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { User, type UserProps } from '../../../domain/entities/user.entity.js';
import { UserRole } from '../../../../roles/domain/enums/user-role.enum.js';
import { UserAlreadyExistsException } from '../../../domain/exceptions/user-already-exists.exception.js';
import type { UserRepositoryPort } from '../../../application/ports/user.repository.port.js';
import { UserOrmEntity } from '../entities/user.orm-entity.js';
import { RoleOrmEntity } from '../../../../roles/infrastructure/persistence/entities/role.orm-entity.js';
import { UserPersistenceMapper } from '../mappers/user.persistence-mapper.js';

@Injectable()
export class TypeOrmUserRepository implements UserRepositoryPort {
  constructor(
    @InjectRepository(UserOrmEntity) private readonly users: Repository<UserOrmEntity>,
    @InjectRepository(RoleOrmEntity) private readonly roles: Repository<RoleOrmEntity>,
  ) {}

  async create(user: User): Promise<User> {
    const role = await this.ensureRole(user.role);
    try {
      const saved = await this.users.save(UserPersistenceMapper.toPersistence(user, role));
      return UserPersistenceMapper.toDomain(saved, user.passwordHash);
    } catch (error) {
      this.rethrowEmailConflict(error, user.email);
      throw error;
    }
  }

  async findById(id: string): Promise<User | null> {
    const row = await this.users.createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .addSelect('user.passwordHash')
      .where('user.id = :id', { id })
      .getOne();
    return row ? UserPersistenceMapper.toDomain(row) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const row = await this.users.createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: email.trim().toLowerCase() })
      .getOne();
    return row ? UserPersistenceMapper.toDomain(row) : null;
  }

  async findAll(): Promise<User[]> {
    const rows = await this.users.find({ order: { createdAt: 'DESC' } });
    return rows.map((row) => UserPersistenceMapper.toDomain(row, 'not-exposed'));
  }

  async update(id: string, props: UserProps): Promise<User | null> {
    const role = await this.ensureRole(props.role);
    const { id: _id, createdAt: _createdAt, role: _role, ...changes } = props;
    try {
      const result = await this.users.update({ id }, { ...changes, roleId: role.id });
      if (!result.affected) return null;
      return this.findById(id);
    } catch (error) {
      this.rethrowEmailConflict(error, props.email);
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.users.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  private async ensureRole(name: UserRole): Promise<RoleOrmEntity> {
    const role = await this.roles.findOneBy({ name });
    if (!role) throw new Error(`El rol ${name} no está inicializado.`);
    return role;
  }

  private rethrowEmailConflict(error: unknown, email: string): void {
    if (
      error instanceof QueryFailedError &&
      typeof error.driverError === 'object' &&
      error.driverError !== null &&
      'code' in error.driverError &&
      error.driverError.code === 'ER_DUP_ENTRY'
    ) {
      throw new UserAlreadyExistsException(email);
    }
  }
}
