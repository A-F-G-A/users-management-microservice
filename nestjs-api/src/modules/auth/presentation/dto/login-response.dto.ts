import { ApiProperty } from '@nestjs/swagger';
import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';

export class AuthenticatedProfileDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'Usuario de prueba' }) nombre!: string;
  @ApiProperty({ example: 'usuario@example.com' }) email!: string;
  @ApiProperty({ enum: UserRole, example: UserRole.USER }) role!: UserRole;
}

export class LoginResponseDto {
  @ApiProperty({ description: 'JWT firmado; enviarlo como Bearer token.', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken!: string;

  @ApiProperty({ example: 'Bearer' })
  tokenType!: 'Bearer';

  @ApiProperty({ example: '15m' })
  expiresIn!: string;

  @ApiProperty({ type: AuthenticatedProfileDto })
  user!: AuthenticatedProfileDto;
}
