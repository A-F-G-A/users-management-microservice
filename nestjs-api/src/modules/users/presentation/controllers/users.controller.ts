import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse, ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse,
  ApiForbiddenResponse, ApiNoContentResponse, ApiNotFoundResponse, ApiOkResponse,
  ApiOperation, ApiTags, ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../../common/guards/roles.guard.js';
import { Roles } from '../../../../common/decorators/roles.decorator.js';
import { UserRole } from '../../../roles/domain/enums/user-role.enum.js';
import { USERS_USE_CASES, type UsersUseCases } from '../../application/ports/input/users.use-cases.js';
import { CreateUserDto } from '../dto/create-user.dto.js';
import { UpdateUserDto } from '../dto/update-user.dto.js';
import { UserResponseDto } from '../dto/user-response.dto.js';

@ApiTags('Users')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Falta un JWT válido.' })
@ApiForbiddenResponse({ description: 'El usuario no tiene permisos para esta operación.' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('users')
export class UsersController {
  constructor(@Inject(USERS_USE_CASES) private readonly users: UsersUseCases) {}

  @Post()
  @ApiOperation({ summary: 'Crear un usuario (ADMIN)' })
  @ApiCreatedResponse({ type: UserResponseDto })
  @ApiBadRequestResponse({ description: 'Los datos del usuario no son válidos.' })
  @ApiConflictResponse({ description: 'El correo ya está registrado.' })
  async create(@Body() body: CreateUserDto): Promise<UserResponseDto> {
    const user = await this.users.create(body);
    return UserResponseDto.fromDomain(user);
  }

  @Get()
  @ApiOperation({ summary: 'Listar usuarios (ADMIN)' })
  @ApiOkResponse({ type: UserResponseDto, isArray: true })
  async findAll(): Promise<UserResponseDto[]> {
    return (await this.users.findAll()).map((user) => UserResponseDto.fromDomain(user));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar usuario por ID (ADMIN)' })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiNotFoundResponse({ description: 'Usuario no encontrado.' })
  async findById(@Param('id', new ParseUUIDPipe()) id: string): Promise<UserResponseDto> {
    return UserResponseDto.fromDomain(await this.users.findById(id));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualizar usuario (ADMIN)' })
  @ApiOkResponse({ type: UserResponseDto })
  @ApiBadRequestResponse({ description: 'Los datos de actualización no son válidos.' })
  @ApiNotFoundResponse({ description: 'Usuario no encontrado.' })
  @ApiConflictResponse({ description: 'El correo ya está registrado.' })
  async update(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() body: UpdateUserDto,
  ): Promise<UserResponseDto> {
    return UserResponseDto.fromDomain(await this.users.update(id, body));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Eliminar usuario (ADMIN)' })
  @ApiNoContentResponse({ description: 'Usuario eliminado.' })
  @ApiNotFoundResponse({ description: 'Usuario no encontrado.' })
  async delete(@Param('id', new ParseUUIDPipe()) id: string): Promise<void> {
    await this.users.delete(id);
  }
}
