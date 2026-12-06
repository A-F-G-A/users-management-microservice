import { Controller, Get, UseGuards, Inject } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../../common/guards/roles.guard.js';
import { Roles } from '../../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../domain/enums/user-role.enum.js';
import { ROLES_USE_CASES, type RolesUseCases } from '../../application/ports/input/roles.use-cases.js';
import { RoleResponseDto } from '../dto/role-response.dto.js';

@ApiTags('Roles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('roles')
export class RolesController {
  constructor(@Inject(ROLES_USE_CASES) private readonly roles: RolesUseCases) {}

  @Get()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Consultar roles disponibles (ADMIN)' })
  @ApiOkResponse({ type: RoleResponseDto, isArray: true })
  findAll() {
    return this.roles.findAll();
  }
}
