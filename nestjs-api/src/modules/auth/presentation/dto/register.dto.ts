import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Andrés Guzmán' })
  @IsString()
  @MaxLength(120)
  nombre!: string;

  @ApiProperty({ example: 'usuario@example.com' })
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ example: 'ClaveSegura2026!', minLength: 10, writeOnly: true })
  @IsString()
  @MinLength(10)
  @MaxLength(72)
  password!: string;
}
