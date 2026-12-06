import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOperation, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly dataSource: DataSource) {}

  @Get()
  @ApiOperation({ summary: 'Verificar disponibilidad de API y conexión con MySQL' })
  @ApiServiceUnavailableResponse({ description: 'La base de datos no está disponible.' })
  async check() {
    try {
      await this.dataSource.query('SELECT 1');
      return {
        status: 'UP',
        database: 'UP',
        service: 'users-management-api',
        timestamp: new Date().toISOString(),
      };
    } catch {
      throw new ServiceUnavailableException('La base de datos no está disponible.');
    }
  }
}
