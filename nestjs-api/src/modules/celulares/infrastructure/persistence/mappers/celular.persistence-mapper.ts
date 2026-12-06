import { Celular, type CelularProps } from '../../../domain/entities/celular.entity.js';
import { CelularOrmEntity } from '../entities/celular.orm-entity.js';

export class CelularPersistenceMapper {
  static toDomain(row: CelularOrmEntity): Celular {
    const props: CelularProps = {
      id: row.id,
      marca: row.marca,
      imei: row.imei,
      pulgadas: Number(row.pulgadas),
      megapixeles: Number(row.megapixeles),
      ram: Number(row.ram),
      almacenamientoPrincipal: Number(row.almacenamientoPrincipal),
      almacenamientoSecundario:
        row.almacenamientoSecundario === null
          ? null
          : Number(row.almacenamientoSecundario),
      sistemaOperativo: row.sistemaOperativo,
      operador: row.operador,
      tecnologiaBanda: row.tecnologiaBanda,
      wifi: Boolean(row.wifi),
      bluetooth: Boolean(row.bluetooth),
      camaras: Number(row.camaras),
      marcaCpu: row.marcaCpu,
      velocidadCpu: Number(row.velocidadCpu),
      nfc: Boolean(row.nfc),
      huella: Boolean(row.huella),
      ir: Boolean(row.ir),
      resisteAgua: Boolean(row.resisteAgua),
      cantidadSim: Number(row.cantidadSim),
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };

    return Celular.reconstitute(props);
  }

  static toPersistence(celular: Celular): CelularOrmEntity {
    return Object.assign(new CelularOrmEntity(), celular.toPrimitives());
  }
}
