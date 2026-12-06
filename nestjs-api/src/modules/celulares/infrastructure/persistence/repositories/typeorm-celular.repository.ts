import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryFailedError, Repository } from 'typeorm';
import { Celular, type CelularProps } from '../../../domain/entities/celular.entity.js';
import { DuplicateImeiException } from '../../../domain/exceptions/duplicate-imei.exception.js';
import type {
  CelularPage,
  CelularRepositoryPort,
} from '../../../application/ports/celular.repository.port.js';
import { CelularOrmEntity } from '../entities/celular.orm-entity.js';
import { CelularPersistenceMapper } from '../mappers/celular.persistence-mapper.js';

@Injectable()
export class TypeOrmCelularRepository implements CelularRepositoryPort {
  constructor(
    @InjectRepository(CelularOrmEntity)
    private readonly repository: Repository<CelularOrmEntity>,
  ) {}

  async create(celular: Celular): Promise<Celular> {
    try {
      const saved = await this.repository.save(
        CelularPersistenceMapper.toPersistence(celular),
      );
      return CelularPersistenceMapper.toDomain(saved);
    } catch (error) {
      this.rethrowDuplicateImei(error, celular.imei);
      throw error;
    }
  }

  async findById(id: string): Promise<Celular | null> {
    const row = await this.repository.findOne({ where: { id } });
    return row ? CelularPersistenceMapper.toDomain(row) : null;
  }

  async findByImei(imei: string): Promise<Celular | null> {
    const row = await this.repository.findOne({ where: { imei } });
    return row ? CelularPersistenceMapper.toDomain(row) : null;
  }

  async findAll(page: number, limit: number): Promise<CelularPage> {
    const [rows, total] = await this.repository.findAndCount({
      order: { marca: 'ASC', id: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      items: rows.map((row) => CelularPersistenceMapper.toDomain(row)),
      total,
      page,
      limit,
    };
  }

  async update(id: string, celular: CelularProps): Promise<Celular | null> {
    try {
      const result = await this.repository.update(
        { id },
        CelularPersistenceMapper.toPersistence(
          // The service has already created and validated this updated domain object.
          // Reconstituting keeps the adapter boundary explicit.
          Celular.reconstitute(celular),
        ),
      );
      if (!result.affected) return null;
      return this.findById(id);
    } catch (error) {
      this.rethrowDuplicateImei(error, celular.imei);
      throw error;
    }
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.repository.delete({ id });
    return (result.affected ?? 0) > 0;
  }

  private rethrowDuplicateImei(error: unknown, imei: string): void {
    if (
      error instanceof QueryFailedError &&
      typeof error.driverError === 'object' &&
      error.driverError !== null &&
      'code' in error.driverError &&
      error.driverError.code === 'ER_DUP_ENTRY'
    ) {
      throw new DuplicateImeiException(imei);
    }
  }
}
