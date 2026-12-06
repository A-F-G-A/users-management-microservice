import { DomainValidationException } from '../../../../common/domain/domain-validation.exception.js';
import { Imei } from '../value-objects/imei.vo.js';

/** Business attributes assigned in exercise 11 (Celular). */
export interface CelularAttributes {
  marca: string;
  imei: string;
  pulgadas: number;
  megapixeles: number;
  ram: number;
  almacenamientoPrincipal: number;
  almacenamientoSecundario: number | null;
  sistemaOperativo: string;
  operador: string;
  tecnologiaBanda: string;
  wifi: boolean;
  bluetooth: boolean;
  camaras: number;
  marcaCpu: string;
  velocidadCpu: number;
  nfc: boolean;
  huella: boolean;
  ir: boolean;
  resisteAgua: boolean;
  cantidadSim: number;
}

export interface CelularProps extends CelularAttributes {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

export type CreateCelularAttributes = CelularAttributes;
export type UpdateCelularAttributes = Partial<CelularAttributes>;

/**
 * Pure domain entity. It has no dependency on NestJS, TypeORM or HTTP.
 * Storage capacities and RAM are expressed in GB; CPU speed is expressed in GHz.
 */
export class Celular {
  private constructor(private readonly props: CelularProps) {}

  static create(
    props: CelularProps,
  ): Celular {
    Celular.validate(props);
    return new Celular({ ...props });
  }

  static reconstitute(props: CelularProps): Celular {
    return Celular.create(props);
  }

  update(
    changes: UpdateCelularAttributes,
    updatedAt: Date = new Date(),
  ): Celular {
    return Celular.create({
      ...this.props,
      ...changes,
      id: this.props.id,
      createdAt: this.props.createdAt,
      updatedAt,
    });
  }

  private static validate(props: CelularProps): void {
    if (!props.id?.trim()) {
      throw new DomainValidationException('El identificador del celular es obligatorio.');
    }

    Imei.create(props.imei);

    const requiredText: Array<[string, string]> = [
      ['marca', props.marca],
      ['sistemaOperativo', props.sistemaOperativo],
      ['operador', props.operador],
      ['tecnologiaBanda', props.tecnologiaBanda],
      ['marcaCpu', props.marcaCpu],
    ];

    const textLimits: Record<string, number> = {
      marca: 100,
      sistemaOperativo: 120,
      operador: 120,
      tecnologiaBanda: 120,
      marcaCpu: 100,
    };

    for (const [field, value] of requiredText) {
      if (typeof value !== 'string' || value.trim().length === 0) {
        throw new DomainValidationException(`El campo ${field} es obligatorio.`);
      }
      if (value.trim().length > textLimits[field]) {
        throw new DomainValidationException(`El campo ${field} supera ${textLimits[field]} caracteres.`);
      }
    }

    const positiveNumbers: Array<[string, number]> = [
      ['pulgadas', props.pulgadas],
      ['megapixeles', props.megapixeles],
      ['ram', props.ram],
      ['almacenamientoPrincipal', props.almacenamientoPrincipal],
      ['velocidadCpu', props.velocidadCpu],
    ];

    for (const [field, value] of positiveNumbers) {
      if (!Number.isFinite(value) || value <= 0) {
        throw new DomainValidationException(`El campo ${field} debe ser un número mayor que cero.`);
      }
    }

    if (
      props.almacenamientoSecundario !== null &&
      (!Number.isInteger(props.almacenamientoSecundario) || props.almacenamientoSecundario <= 0)
    ) {
      throw new DomainValidationException(
        'El campo almacenamientoSecundario debe ser un entero positivo o null.',
      );
    }

    if (
      !Number.isInteger(props.ram) ||
      !Number.isInteger(props.almacenamientoPrincipal) ||
      props.ram > 65535 ||
      props.almacenamientoPrincipal > 65535
    ) {
      throw new DomainValidationException(
        'La memoria RAM y el almacenamiento principal deben ser enteros positivos expresados en GB y compatibles con el rango permitido.',
      );
    }
    if (props.almacenamientoSecundario !== null && props.almacenamientoSecundario > 65535) {
      throw new DomainValidationException('El almacenamiento secundario supera el rango permitido en GB.');
    }

    if (!Number.isInteger(props.camaras) || props.camaras < 1 || props.camaras > 255) {
      throw new DomainValidationException('El campo camaras debe ser un entero entre 1 y 255.');
    }

    if (!Number.isInteger(props.cantidadSim) || props.cantidadSim < 1 || props.cantidadSim > 255) {
      throw new DomainValidationException('El campo cantidadSim debe ser un entero entre 1 y 255.');
    }

    const booleanFields: Array<[string, unknown]> = [
      ['wifi', props.wifi],
      ['bluetooth', props.bluetooth],
      ['nfc', props.nfc],
      ['huella', props.huella],
      ['ir', props.ir],
      ['resisteAgua', props.resisteAgua],
    ];

    for (const [field, value] of booleanFields) {
      if (typeof value !== 'boolean') {
        throw new DomainValidationException(`El campo ${field} debe ser booleano.`);
      }
    }

    if (!(props.createdAt instanceof Date) || Number.isNaN(props.createdAt.getTime())) {
      throw new DomainValidationException('La fecha de creación no es válida.');
    }

    if (!(props.updatedAt instanceof Date) || Number.isNaN(props.updatedAt.getTime())) {
      throw new DomainValidationException('La fecha de actualización no es válida.');
    }
  }

  toPrimitives(): CelularProps {
    return { ...this.props };
  }

  get id(): string { return this.props.id; }
  get marca(): string { return this.props.marca; }
  get imei(): string { return this.props.imei; }
  get pulgadas(): number { return this.props.pulgadas; }
  get megapixeles(): number { return this.props.megapixeles; }
  get ram(): number { return this.props.ram; }
  get almacenamientoPrincipal(): number { return this.props.almacenamientoPrincipal; }
  get almacenamientoSecundario(): number | null { return this.props.almacenamientoSecundario; }
  get sistemaOperativo(): string { return this.props.sistemaOperativo; }
  get operador(): string { return this.props.operador; }
  get tecnologiaBanda(): string { return this.props.tecnologiaBanda; }
  get wifi(): boolean { return this.props.wifi; }
  get bluetooth(): boolean { return this.props.bluetooth; }
  get camaras(): number { return this.props.camaras; }
  get marcaCpu(): string { return this.props.marcaCpu; }
  get velocidadCpu(): number { return this.props.velocidadCpu; }
  get nfc(): boolean { return this.props.nfc; }
  get huella(): boolean { return this.props.huella; }
  get ir(): boolean { return this.props.ir; }
  get resisteAgua(): boolean { return this.props.resisteAgua; }
  get cantidadSim(): number { return this.props.cantidadSim; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }
}
