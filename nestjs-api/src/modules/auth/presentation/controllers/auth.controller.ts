import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards, Inject } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator.js';
import { AuthRateLimitGuard } from '../../infrastructure/security/auth-rate-limit.guard.js';
import type { AuthenticatedUser } from '../../infrastructure/security/jwt.strategy.js';
import { AUTH_USE_CASES, type AuthUseCases } from '../../application/ports/input/auth.use-cases.js';
import { RegisterDto } from '../dto/register.dto.js';
import { LoginDto } from '../dto/login.dto.js';
import { UserResponseDto } from '../../../users/presentation/dto/user-response.dto.js';
import { LoginResponseDto } from '../dto/login-response.dto.js';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(@Inject(AUTH_USE_CASES) private readonly auth: AuthUseCases) {}

  @Post('register')
  @UseGuards(AuthRateLimitGuard)
  @ApiOperation({ summary: 'Registrar un usuario USER' })
  @ApiCreatedResponse({ type: UserResponseDto })
  async register(@Body() body: RegisterDto): Promise<UserResponseDto> {
    return UserResponseDto.fromDomain(await this.auth.register(body));
  }

  @Post('login')
  @UseGuards(AuthRateLimitGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión y obtener JWT' })
  @ApiUnauthorizedResponse({ description: 'Credenciales inválidas o cuenta inactiva.' })
  @ApiOkResponse({ type: LoginResponseDto, description: 'Devuelve accessToken y datos públicos del usuario.' })
  login(@Body() body: LoginDto): Promise<LoginResponseDto> {
    return this.auth.login(body.email, body.password);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Consultar el usuario autenticado' })
  @ApiOkResponse({ description: 'Perfil público del usuario autenticado.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente, inválido, expirado o usuario inactivo.' })
  me(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }
}
