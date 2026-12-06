import { ApiProperty } from '@nestjs/swagger';
import type { Celular } from '../../domain/entities/celular.entity.js';

export class CelularResponseDto {
  @ApiProperty() id!: string;
  @ApiProperty() marca!: string;
  @ApiProperty() imei!: string;
  @ApiProperty() pulgadas!: number;
  @ApiProperty() megapixeles!: number;
  @ApiProperty() ram!: number;
  @ApiProperty() almacenamientoPrincipal!: number;
  @ApiProperty({ nullable: true }) almacenamientoSecundario!: number | null;
  @ApiProperty() sistemaOperativo!: string;
  @ApiProperty() operador!: string;
  @ApiProperty() tecnologiaBanda!: string;
  @ApiProperty() wifi!: boolean;
  @ApiProperty() bluetooth!: boolean;
  @ApiProperty() camaras!: number;
  @ApiProperty() marcaCpu!: string;
  @ApiProperty() velocidadCpu!: number;
  @ApiProperty() nfc!: boolean;
  @ApiProperty() huella!: boolean;
  @ApiProperty() ir!: boolean;
  @ApiProperty() resisteAgua!: boolean;
  @ApiProperty() cantidadSim!: number;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;

  static fromDomain(celular: Celular): CelularResponseDto {
    return Object.assign(new CelularResponseDto(), celular.toPrimitives());
  }
}
