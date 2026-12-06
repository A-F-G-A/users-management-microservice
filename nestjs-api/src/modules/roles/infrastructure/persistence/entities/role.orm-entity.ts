import { Column, CreateDateColumn, Entity, Index, PrimaryColumn } from 'typeorm';
import { UserRole } from '../../../domain/enums/user-role.enum.js';

@Entity({ name: 'roles' })
export class RoleOrmEntity {
  @PrimaryColumn('char', { length: 36 })
  id!: string;

  @Index('uq_roles_name', { unique: true })
  @Column({ type: 'varchar', length: 30 })
  name!: UserRole;

  @Column({ type: 'varchar', length: 160 })
  description!: string;

  @CreateDateColumn({ type: 'datetime', precision: 6 })
  createdAt!: Date;
}
