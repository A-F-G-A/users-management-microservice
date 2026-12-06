import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../domain/enums/user-role.enum.js';

export class RoleResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ enum: UserRole }) name!: UserRole;
  @ApiProperty({ example: 'Rol de administrador del sistema' }) description!: string;
}
