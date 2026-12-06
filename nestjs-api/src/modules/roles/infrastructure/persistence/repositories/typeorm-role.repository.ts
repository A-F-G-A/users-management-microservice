import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { RoleRecord, RoleRepositoryPort } from '../../../application/ports/output/role.repository.port.js';
import { RoleOrmEntity } from '../entities/role.orm-entity.js';

@Injectable()
export class TypeOrmRoleRepository implements RoleRepositoryPort {
  constructor(
    @InjectRepository(RoleOrmEntity)
    private readonly repository: Repository<RoleOrmEntity>,
  ) {}

  async findByName(name: RoleRecord['name']): Promise<RoleRecord | null> {
    const row = await this.repository.findOneBy({ name });
    return row ? this.toRecord(row) : null;
  }

  async create(role: RoleRecord): Promise<void> {
    await this.repository.insert(this.repository.create(role));
  }

  async findAll(): Promise<RoleRecord[]> {
    const rows = await this.repository.find({ order: { name: 'ASC' } });
    return rows.map((row) => this.toRecord(row));
  }

  private toRecord(row: RoleOrmEntity): RoleRecord {
    return { id: row.id, name: row.name, description: row.description };
  }
}
