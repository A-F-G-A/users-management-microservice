import { DomainValidationException } from '../../../../common/domain/domain-validation.exception.js';

/**
 * IMEI value object.
 * The identifier is intentionally stored as a string to preserve leading zeroes.
 */
export class Imei {
  private constructor(private readonly rawValue: string) {}

  static create(value: string): Imei {
    if (typeof value !== 'string' || !/^\d{15}$/.test(value)) {
      throw new DomainValidationException(
        'El IMEI debe contener exactamente 15 dígitos numéricos.',
      );
    }

    if (!Imei.passesLuhn(value)) {
      throw new DomainValidationException(
        'El IMEI no supera la validación del dígito de control (Luhn).',
      );
    }

    return new Imei(value);
  }

  private static passesLuhn(value: string): boolean {
    const digits = value.split('').map(Number);
    const checkDigit = digits.pop();

    if (checkDigit === undefined) return false;

    const sum = digits.reduce((total, digit, index) => {
      // For a 15-digit IMEI, double every second digit from the left
      // among the first 14 digits (indexes 1, 3, 5, ...).
      if (index % 2 === 1) {
        const doubled = digit * 2;
        return total + (doubled > 9 ? doubled - 9 : doubled);
      }
      return total + digit;
    }, 0);

    return (10 - (sum % 10)) % 10 === checkDigit;
  }

  get value(): string {
    return this.rawValue;
  }

  toString(): string {
    return this.rawValue;
  }

  equals(other: Imei): boolean {
    return this.rawValue === other.rawValue;
  }
}
