import { DomainValidationException } from '../../../../common/domain/domain-validation.exception.js';
import { Imei } from './imei.vo.js';

describe('Imei', () => {
  it('accepts a 15-digit IMEI with a valid Luhn check digit', () => {
    const imei = Imei.create('490154203237518');
    expect(imei.toString()).toBe('490154203237518');
  });

  it.each([
    '49015420323751',
    '4901542032375180',
    '49015420323751A',
    '490154203237517',
    '',
  ])('rejects invalid IMEI %s', (value) => {
    expect(() => Imei.create(value)).toThrow(DomainValidationException);
  });

  it('preserves the value as a string', () => {
    expect(Imei.create('490154203237518').value).toBe('490154203237518');
  });
});
