import { randomUUID } from 'node:crypto';
import { DomainValidationException } from '../../../../common/domain/domain-validation.exception.js';
import { Inject, Injectable } from '@nestjs/common';
import type {
  CelularAttributes,
  Celular,
  UpdateCelularAttributes,
} from '../../domain/entities/celular.entity.js';
import { Celular as CelularEntity } from '../../domain/entities/celular.entity.js';
import { CelularNotFoundException } from '../../domain/exceptions/celular-not-found.exception.js';
import { Imei } from '../../domain/value-objects/imei.vo.js';
import type { CelularesUseCases } from '../ports/input/celulares.use-cases.js';
import {
  CELULAR_REPOSITORY,
  type CelularPage,
  type CelularRepositoryPort,
} from '../ports/celular.repository.port.js';

@Injectable()
export class CelularesService implements CelularesUseCases {
  constructor(
    @Inject(CELULAR_REPOSITORY)
    private readonly repository: CelularRepositoryPort,
  ) {}

  async create(attributes: CelularAttributes): Promise<Celular> {
    const now = new Date();
    const celular = CelularEntity.create({
      ...attributes,
      almacenamientoSecundario: attributes.almacenamientoSecundario ?? null,
      id: randomUUID(),
      createdAt: now,
      updatedAt: now,
    });

    return this.repository.create(celular);
  }

  async findAll(page = 1, limit = 20): Promise<CelularPage> {
    return this.repository.findAll(page, limit);
  }

  async findById(id: string): Promise<Celular> {
    const celular = await this.repository.findById(id);
    if (!celular) throw new CelularNotFoundException(id);
    return celular;
  }

  async findByImei(imei: string): Promise<Celular> {
    Imei.create(imei);
    const celular = await this.repository.findByImei(imei);
    if (!celular) throw new CelularNotFoundException(`IMEI ${imei}`);
    return celular;
  }

  async update(id: string, changes: UpdateCelularAttributes): Promise<Celular> {
    if (Object.keys(changes).length === 0) {
      throw new DomainValidationException('Debe proporcionar al menos un campo para actualizar.');
    }
    const current = await this.findById(id);
    const updated = current.update(changes);
    const result = await this.repository.update(id, updated.toPrimitives());
    if (!result) throw new CelularNotFoundException(id);
    return result;
  }

  async delete(id: string): Promise<void> {
    const deleted = await this.repository.delete(id);
    if (!deleted) throw new CelularNotFoundException(id);
  }
}
