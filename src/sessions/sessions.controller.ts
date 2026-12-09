import {
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { SessionsService } from './sessions.service';

@ApiTags('sessions')
@ApiBearerAuth()
@Controller('sessions')
export class SessionsController {
  constructor(private readonly sessionsService: SessionsService) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return this.sessionsService.list(user.id, user.sesionId);
  }

  @Delete(':id')
  async revoke(
    @CurrentUser('id') usuarioId: number,
    @Param('id', ParseUUIDPipe) sesionId: string,
  ) {
    await this.sessionsService.revoke(usuarioId, sesionId);
    return { message: 'Sesión cerrada' };
  }
}
