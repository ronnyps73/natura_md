import { Body, Controller, Delete, Get, Headers, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Public } from '../common/decorators/public.decorator';
import { AuthService } from './auth.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { AuthUser } from './interfaces/auth-user.interface';
import { Throttle } from '@nestjs/throttler';
import { ApiBearerAuth } from '@nestjs/swagger';
import { UsuariosService } from 'src/usuarios/usuarios.service';
import { SessionsService } from 'src/sessions/sessions.service';

const STRICT = { default: { limit: 5, ttl: 60_000 } }; // 5 intentos / minuto

@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly usuariosService: UsuariosService,
    private readonly sessionsService: SessionsService,
  ) {}

  @Public()
  @Post('register')
  @Throttle(STRICT)
  register(@Body() dto: RegisterDto, @Headers('user-agent') ua?: string) {
    return this.auth.register(dto, ua);
  }

  @Public()
  @Throttle(STRICT)
  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() dto: LoginDto, @Headers('user-agent') ua?: string) {
    return this.auth.login(dto, ua);
  }

  @ApiBearerAuth()
  @Get('me')
  me(@CurrentUser('id') id: number) {
    return this.usuariosService.findOne(id, true);
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Post('change-password')
  changePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto) {
    return this.auth.changePassword(user.id, user.sesionId, dto);
  }

  @Public()
  @Throttle(STRICT)
  @HttpCode(HttpStatus.OK)
  @Post('forgot-password')
  forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.auth.forgotPassword(dto);
  }

  @Public()
  @HttpCode(HttpStatus.OK)
  @Post('reset-password')
  resetPassword(@Body() dto: ResetPasswordDto) {
    return this.auth.resetPassword(dto);
  }

  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @Delete('delete-account')
  deleteAccount(@CurrentUser('id') usuarioId: number) {
    return this.auth.deleteAccount(usuarioId);
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout')
  async logout(@CurrentUser() user: AuthUser) {
    await this.sessionsService.logout(user.sesionId);
    return { message: 'Sesión cerrada' };
  }

  @HttpCode(HttpStatus.OK)
  @Post('logout-all')
  async logoutAll(@CurrentUser('id') usuarioId: number) {
    await this.sessionsService.logoutAll(usuarioId);
    return { message: 'Todas las sesiones cerradas correctamente' };
  }

}
