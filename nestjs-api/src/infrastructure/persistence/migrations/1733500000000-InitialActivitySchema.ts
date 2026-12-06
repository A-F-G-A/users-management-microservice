import type { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialActivitySchema1733500000000 implements MigrationInterface {
  name = 'InitialActivitySchema1733500000000';

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE roles (
        id CHAR(36) NOT NULL,
        name VARCHAR(30) NOT NULL,
        description VARCHAR(160) NOT NULL,
        createdAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        CONSTRAINT pk_roles PRIMARY KEY (id),
        CONSTRAINT uq_roles_name UNIQUE (name)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE users (
        id CHAR(36) NOT NULL,
        nombre VARCHAR(120) NOT NULL,
        email VARCHAR(254) NOT NULL,
        passwordHash VARCHAR(255) NOT NULL,
        roleId CHAR(36) NOT NULL,
        isActive BOOLEAN NOT NULL DEFAULT TRUE,
        createdAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updatedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        CONSTRAINT pk_users PRIMARY KEY (id),
        CONSTRAINT uq_users_email UNIQUE (email),
        CONSTRAINT fk_users_role FOREIGN KEY (roleId) REFERENCES roles(id) ON DELETE RESTRICT
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    await queryRunner.query(`
      CREATE TABLE celulares (
        id CHAR(36) NOT NULL,
        marca VARCHAR(100) NOT NULL,
        imei CHAR(15) NOT NULL,
        pulgadas DOUBLE NOT NULL,
        megapixeles DOUBLE NOT NULL,
        ram SMALLINT UNSIGNED NOT NULL,
        almacenamientoPrincipal SMALLINT UNSIGNED NOT NULL,
        almacenamientoSecundario SMALLINT UNSIGNED NULL,
        sistemaOperativo VARCHAR(120) NOT NULL,
        operador VARCHAR(120) NOT NULL,
        tecnologiaBanda VARCHAR(120) NOT NULL,
        wifi BOOLEAN NOT NULL,
        bluetooth BOOLEAN NOT NULL,
        camaras TINYINT UNSIGNED NOT NULL,
        marcaCpu VARCHAR(100) NOT NULL,
        velocidadCpu DOUBLE NOT NULL,
        nfc BOOLEAN NOT NULL,
        huella BOOLEAN NOT NULL,
        ir BOOLEAN NOT NULL,
        resisteAgua BOOLEAN NOT NULL,
        cantidadSim TINYINT UNSIGNED NOT NULL,
        createdAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
        updatedAt DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
        CONSTRAINT pk_celulares PRIMARY KEY (id),
        CONSTRAINT uq_celulares_imei UNIQUE (imei),
        INDEX ix_celulares_marca (marca)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE IF EXISTS celulares');
    await queryRunner.query('DROP TABLE IF EXISTS users');
    await queryRunner.query('DROP TABLE IF EXISTS roles');
  }
}
