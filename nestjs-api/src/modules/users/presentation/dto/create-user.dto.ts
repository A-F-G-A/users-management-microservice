import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';

export class CreateUserDto {
  @ApiProperty({ example: 'María Pérez' })
  @IsString()
  @MaxLength(120)
  nombre!: string;

  @ApiProperty({ example: 'maria@example.com' })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ example: 'UnaClaveSegura2026!' , minLength: 10, writeOnly: true })
  @IsString()
  @MinLength(10)
  @MaxLength(72)
  password!: string;

  @ApiPropertyOptional({ enum: UserRole, default: UserRole.USER })
  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole;
}
