import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CelularOrmEntity } from './infrastructure/persistence/entities/celular.orm-entity.js';
import { CELULAR_REPOSITORY } from './application/ports/celular.repository.port.js';
import { CELULARES_USE_CASES } from './application/ports/input/celulares.use-cases.js';
import { TypeOrmCelularRepository } from './infrastructure/persistence/repositories/typeorm-celular.repository.js';
import { CelularesService } from './application/services/celulares.service.js';
import { CelularesController } from './presentation/controllers/celulares.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([CelularOrmEntity])],
  controllers: [CelularesController],
  providers: [
    TypeOrmCelularRepository,
    { provide: CELULAR_REPOSITORY, useExisting: TypeOrmCelularRepository },
    CelularesService,
    { provide: CELULARES_USE_CASES, useExisting: CelularesService },
  ],
  exports: [CelularesService, CELULARES_USE_CASES],
})
export class CelularesModule {}
