import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Inject,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CELULARES_USE_CASES, type CelularesUseCases } from '../../application/ports/input/celulares.use-cases.js';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../../common/guards/roles.guard.js';
import { Roles } from '../../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';
import { CreateCelularDto } from '../dto/create-celular.dto.js';
import { UpdateCelularDto } from '../dto/update-celular.dto.js';
import { ListCelularesQueryDto } from '../dto/list-celulares-query.dto.js';
import { CelularResponseDto } from '../dto/celular-response.dto.js';
import { CelularPageResponseDto } from '../dto/celular-page-response.dto.js';

@ApiTags('Celulares')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('celulares')
export class CelularesController {
  constructor(@Inject(CELULARES_USE_CASES) private readonly celulares: CelularesUseCases) {}

  @Post()
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Registrar un celular (ADMIN)' })
  @ApiCreatedResponse({ type: CelularResponseDto })
  @ApiBadRequestResponse({ description: 'Los atributos o el IMEI no son válidos.' })
  @ApiConflictResponse({ description: 'El IMEI ya está registrado.' })
  @ApiUnauthorizedResponse({ description: 'Falta un JWT válido.' })
  @ApiForbiddenResponse({ description: 'El usuario no tiene rol ADMIN.' })
  async create(@Body() body: CreateCelularDto): Promise<CelularResponseDto> {
    const celular = await this.celulares.create(body);
    return CelularResponseDto.fromDomain(celular);
  }

  @Get()
  @Roles(UserRole.ADMIN, UserRole.USER)
  @ApiOperation({ summary: 'Listar celulares (ADMIN, USER)' })
  @ApiOkResponse({ type: CelularPageResponseDto })
  @ApiUnauthorizedResponse({ description: 'Falta un JWT válido.' })
  async findAll(@Query() query: ListCelularesQueryDto): Promise<CelularPageResponseDto> {
    const result = await this.celulares.findAll(query.page, query.limit);
    return {
      ...result,
      items: result.items.map((celular) => CelularResponseDto.fromDomain(celular)),
    };
  }

  @Get('by-imei/:imei')
  @Roles(UserRole.ADMIN, UserRole.USER)
  @ApiOperation({ summary: 'Consultar celular por IMEI (ADMIN, USER)' })
  @ApiOkResponse({ type: CelularResponseDto })
  @ApiNotFoundResponse({ description: 'No existe un celular con ese IMEI.' })
  @ApiBadRequestResponse({ description: 'El IMEI no es válido.' })
  async findByImei(@Param('imei') imei: string): Promise<CelularResponseDto> {
    return CelularResponseDto.fromDomain(await this.celulares.findByImei(imei));
  }

  @Get(':id')
  @Roles(UserRole.ADMIN, UserRole.USER)
  @ApiOperation({ summary: 'Consultar celular por identificador (ADMIN, USER)' })
  @ApiOkResponse({ type: CelularResponseDto })
  @ApiNotFoundResponse({ description: 'Celular no encontrado.' })
  async findById(@Param('id', new ParseUUIDPipe()) id: string): Promise<CelularResponseDto> {
    return CelularResponseDto.fromDomain(await this.celulares.findById(id));
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Actualizar un celular (ADMIN)' })
  @ApiOkResponse({ type: CelularResponseDto })
  @ApiBadRequestResponse({ description: 'Los datos de actualización no son válidos.' })
  @ApiNotFoundResponse({ description: 'Celular no encontrado.' })
  @ApiConflictResponse({ description: 'El IMEI ya está registrado.' })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: UpdateCelularDto,
  ): Promise<CelularResponseDto> {
    return CelularResponseDto.fromDomain(await this.celulares.update(id, body));
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar un celular (ADMIN)' })
  @ApiNoContentResponse({ description: 'Celular eliminado.' })
  @ApiNotFoundResponse({ description: 'Celular no encontrado.' })
  async delete(@Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    await this.celulares.delete(id);
  }
}
