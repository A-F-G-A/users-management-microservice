import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../domain/entities/user.entity.js';
import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';

export class UserResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() nombre!: string;
  @ApiProperty() email!: string;
  @ApiProperty({ enum: UserRole }) role!: UserRole;
  @ApiProperty() isActive!: boolean;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;

  static fromDomain(user: User): UserResponseDto {
    return Object.assign(new UserResponseDto(), {
      id: user.id,
      nombre: user.nombre,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    });
  }
}
