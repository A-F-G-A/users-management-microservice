import { Celular, type CelularProps } from './celular.entity.js';
import { DomainValidationException } from '../../../../common/domain/domain-validation.exception.js';

const now = new Date('2026-12-05T12:00:00.000Z');
const validCelular: CelularProps = {
  id: 'a2f4f12e-26e8-4aa0-9679-7fbb10cf512a',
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
  createdAt: now,
  updatedAt: now,
};

describe('Celular domain entity', () => {
  it('creates a valid cellphone with all 20 assigned attributes', () => {
    const celular = Celular.create(validCelular);
    expect(celular.toPrimitives()).toEqual(validCelular);
  });

  it('rejects a cellphone with an invalid IMEI', () => {
    expect(() => Celular.create({ ...validCelular, imei: '123456789012345' }))
      .toThrow(DomainValidationException);
  });

  it('rejects non-positive screen size', () => {
    expect(() => Celular.create({ ...validCelular, pulgadas: 0 }))
      .toThrow('El campo pulgadas debe ser un número mayor que cero.');
  });

  it('rejects a non-integer SIM quantity', () => {
    expect(() => Celular.create({ ...validCelular, cantidadSim: 1.5 }))
      .toThrow('El campo cantidadSim debe ser un entero entre 1 y 255.');
  });

  it('updates attributes without changing identity or creation date', () => {
    const celular = Celular.create(validCelular);
    const updatedAt = new Date('2026-12-06T12:00:00.000Z');
    const updated = celular.update({ ram: 12 }, updatedAt);

    expect(updated.id).toBe(celular.id);
    expect(updated.createdAt).toEqual(celular.createdAt);
    expect(updated.updatedAt).toEqual(updatedAt);
    expect(updated.ram).toBe(12);
  });
});
