import { User, type UserProps } from '../../../domain/entities/user.entity.js';
import { UserRole } from '../../../../roles/domain/enums/user-role.enum.js';
import { UserOrmEntity } from '../entities/user.orm-entity.js';

export class UserPersistenceMapper {
  static toDomain(row: UserOrmEntity, passwordHash?: string): User {
    const props: UserProps = {
      id: row.id,
      nombre: row.nombre,
      email: row.email,
      passwordHash: passwordHash ?? row.passwordHash,
      role: row.role.name as UserRole,
      isActive: row.isActive,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
    return User.create(props);
  }

  static toPersistence(user: User, role: UserOrmEntity['role']): UserOrmEntity {
    const props = user.toPrimitives();
    return Object.assign(new UserOrmEntity(), {
      id: props.id,
      nombre: props.nombre,
      email: props.email,
      passwordHash: props.passwordHash,
      role,
      roleId: role.id,
      isActive: props.isActive,
      createdAt: props.createdAt,
      updatedAt: props.updatedAt,
    });
  }
}
