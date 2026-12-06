import type { Celular, CelularProps } from '../../domain/entities/celular.entity.js';

export const CELULAR_REPOSITORY = Symbol('CELULAR_REPOSITORY');

export interface CelularPage {
  items: Celular[];
  total: number;
  page: number;
  limit: number;
}

export interface CelularRepositoryPort {
  create(celular: Celular): Promise<Celular>;
  findById(id: string): Promise<Celular | null>;
  findByImei(imei: string): Promise<Celular | null>;
  findAll(page: number, limit: number): Promise<CelularPage>;
  update(id: string, props: CelularProps): Promise<Celular | null>;
  delete(id: string): Promise<boolean>;
}
