import { ApiProperty } from '@nestjs/swagger';
import { CelularResponseDto } from './celular-response.dto.js';

export class CelularPageResponseDto {
  @ApiProperty({ type: [CelularResponseDto] })
  items!: CelularResponseDto[];

  @ApiProperty({ example: 42 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20, maximum: 100 })
  limit!: number;
}
