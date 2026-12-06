import { PartialType } from '@nestjs/swagger';
import { CreateCelularDto } from './create-celular.dto.js';

export class UpdateCelularDto extends PartialType(CreateCelularDto) {}
