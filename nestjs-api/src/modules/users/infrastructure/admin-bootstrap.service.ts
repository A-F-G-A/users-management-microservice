import { Inject, Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { USERS_USE_CASES, type UsersUseCases } from '../application/ports/input/users.use-cases.js';
import { ROLES_USE_CASES, type RolesUseCases } from '../../roles/application/ports/input/roles.use-cases.js';

@Injectable()
export class AdminBootstrapService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminBootstrapService.name);

  constructor(
    private readonly config: ConfigService,
    @Inject(USERS_USE_CASES) private readonly users: UsersUseCases,
    @Inject(ROLES_USE_CASES) private readonly roles: RolesUseCases,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.roles.ensureDefaults();
    const email = this.config.get<string>('ADMIN_EMAIL');
    const password = this.config.get<string>('ADMIN_PASSWORD');

    if (!email && !password) {
      this.logger.warn('ADMIN_EMAIL/ADMIN_PASSWORD no configurados; no se creó administrador inicial.');
      return;
    }

    if (!email || !password) {
      throw new Error('ADMIN_EMAIL y ADMIN_PASSWORD deben configurarse juntos.');
    }

    await this.users.bootstrapAdmin(email, password);
    this.logger.log('Proceso de bootstrap de administrador completado (sin mostrar credenciales).');
  }
}
