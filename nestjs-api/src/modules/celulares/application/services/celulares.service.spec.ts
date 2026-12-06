import { CelularesService } from './celulares.service.js';
import type { CelularRepositoryPort } from '../ports/celular.repository.port.js';
import type { Celular } from '../../domain/entities/celular.entity.js';

const validAttributes = {
  marca: 'Samsung',
  imei: '490154203237518',
  pulgadas: 6.7,
  megapixeles: 50,
  ram: 8,
  almacenamientoPrincipal: 256,
  almacenamientoSecundario: null,
  sistemaOperativo: 'Android 15',
  operador: 'Libre',
  tecnologiaBanda: '2G/3G/4G/5G',
  wifi: true,
  bluetooth: true,
  camaras: 3,
  marcaCpu: 'Qualcomm',
  velocidadCpu: 3.2,
  nfc: true,
  huella: true,
  ir: false,
  resisteAgua: true,
  cantidadSim: 2,
};

describe('CelularesService', () => {
  it('creates a domain entity and delegates persistence to the output port', async () => {
    let saved: Celular | undefined;
    const repository = {
      create: async (celular: Celular) => { saved = celular; return celular; },
      findById: async () => null,
      findByImei: async () => null,
      findAll: async () => ({ items: [], total: 0, page: 1, limit: 20 }),
      update: async () => null,
      delete: async () => false,
    } satisfies Partial<CelularRepositoryPort>;

    const service = new CelularesService(repository as CelularRepositoryPort);
    const created = await service.create(validAttributes);

    expect(saved).toBeDefined();
    expect(created.id).toMatch(/^[0-9a-f-]{36}$/i);
    expect(created.createdAt).toBeInstanceOf(Date);
    expect(created.updatedAt).toBeInstanceOf(Date);
    expect(created.imei).toBe('490154203237518');
  });
});
