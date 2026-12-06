import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'celulares' })
export class CelularOrmEntity {
  @PrimaryColumn('char', { length: 36 })
  id!: string;

  @Index('ix_celulares_marca')
  @Column({ type: 'varchar', length: 100 })
  marca!: string;

  @Index('uq_celulares_imei', { unique: true })
  @Column({ type: 'char', length: 15 })
  imei!: string;

  @Column({ type: 'double' })
  pulgadas!: number;

  @Column({ type: 'double' })
  megapixeles!: number;

  @Column({ type: 'smallint', unsigned: true })
  ram!: number;

  @Column({ type: 'smallint', unsigned: true })
  almacenamientoPrincipal!: number;

  @Column({ type: 'smallint', unsigned: true, nullable: true })
  almacenamientoSecundario!: number | null;

  @Column({ type: 'varchar', length: 120 })
  sistemaOperativo!: string;

  @Column({ type: 'varchar', length: 120 })
  operador!: string;

  @Column({ type: 'varchar', length: 120 })
  tecnologiaBanda!: string;

  @Column({ type: 'boolean' })
  wifi!: boolean;

  @Column({ type: 'boolean' })
  bluetooth!: boolean;

  @Column({ type: 'tinyint', unsigned: true })
  camaras!: number;

  @Column({ type: 'varchar', length: 100 })
  marcaCpu!: string;

  @Column({ type: 'double' })
  velocidadCpu!: number;

  @Column({ type: 'boolean' })
  nfc!: boolean;

  @Column({ type: 'boolean' })
  huella!: boolean;

  @Column({ type: 'boolean' })
  ir!: boolean;

  @Column({ type: 'boolean' })
  resisteAgua!: boolean;

  @Column({ type: 'tinyint', unsigned: true })
  cantidadSim!: number;

  @CreateDateColumn({ type: 'datetime', precision: 6 })
  createdAt!: Date;

  @UpdateDateColumn({ type: 'datetime', precision: 6 })
  updatedAt!: Date;
}
