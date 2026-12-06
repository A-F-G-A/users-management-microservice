import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'usuario@example.com' })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ example: 'ClaveSegura2026!', writeOnly: true })
  @IsString()
  @MinLength(1)
  @MaxLength(72)
  password!: string;
}
