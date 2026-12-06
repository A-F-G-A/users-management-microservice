import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export class CreateCelularDto {
  @ApiProperty({ example: 'Samsung', maxLength: 100 })
  @IsString()
  @MaxLength(100)
  marca!: string;

  @ApiProperty({ example: '490154203237518', minLength: 15, maxLength: 15 })
  @IsString()
  @Length(15, 15)
  @Matches(/^\d{15}$/)
  imei!: string;

  @ApiProperty({ example: 6.7, description: 'Tamaño de pantalla en pulgadas.' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.1)
  pulgadas!: number;

  @ApiProperty({ example: 50, description: 'Resolución de cámara en megapíxeles.' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.1)
  megapixeles!: number;

  @ApiProperty({ example: 8, description: 'Memoria RAM en GB.' })
  @IsInt()
  @Min(1)
  ram!: number;

  @ApiProperty({ example: 256, description: 'Almacenamiento principal en GB.' })
  @IsInt()
  @Min(1)
  almacenamientoPrincipal!: number;

  @ApiPropertyOptional({ example: 512, nullable: true, description: 'Almacenamiento secundario en GB; null si no aplica.' })
  @IsOptional()
  @IsInt()
  @Min(1)
  almacenamientoSecundario!: number | null;

  @ApiProperty({ example: 'Android 15' })
  @IsString()
  @MaxLength(120)
  sistemaOperativo!: string;

  @ApiProperty({ example: 'Libre' })
  @IsString()
  @MaxLength(120)
  operador!: string;

  @ApiProperty({ example: '2G/3G/4G/5G' })
  @IsString()
  @MaxLength(120)
  tecnologiaBanda!: string;

  @ApiProperty({ example: true })
  @IsBoolean()
  wifi!: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  bluetooth!: boolean;

  @ApiProperty({ example: 3, description: 'Cantidad de cámaras.' })
  @IsInt()
  @Min(1)
  camaras!: number;

  @ApiProperty({ example: 'Qualcomm' })
  @IsString()
  @MaxLength(100)
  marcaCpu!: string;

  @ApiProperty({ example: 3.2, description: 'Velocidad del procesador en GHz.' })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0.1)
  velocidadCpu!: number;

  @ApiProperty({ example: true })
  @IsBoolean()
  nfc!: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  huella!: boolean;

  @ApiProperty({ example: false })
  @IsBoolean()
  ir!: boolean;

  @ApiProperty({ example: true })
  @IsBoolean()
  resisteAgua!: boolean;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  cantidadSim!: number;
}
