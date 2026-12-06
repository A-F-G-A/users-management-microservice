import type {
  Celular,
  CelularAttributes,
  UpdateCelularAttributes,
} from '../../../domain/entities/celular.entity.js';
import type { CelularPage } from '../celular.repository.port.js';

export const CELULARES_USE_CASES = Symbol('CELULARES_USE_CASES');

/** Input port exposed to REST controllers; implementation belongs to the application layer. */
export interface CelularesUseCases {
  create(attributes: CelularAttributes): Promise<Celular>;
  findAll(page?: number, limit?: number): Promise<CelularPage>;
  findById(id: string): Promise<Celular>;
  findByImei(imei: string): Promise<Celular>;
  update(id: string, changes: UpdateCelularAttributes): Promise<Celular>;
  delete(id: string): Promise<void>;
}
