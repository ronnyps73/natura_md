import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { DeepseekService } from './deepseek.service';
import { EvaluacionDto } from './dto/evaluacion.dto';
import { ChatDto } from './dto/chat.dto';
import { ParseBigintIdPipe } from 'src/common/pipes/parse-bigint-id.pipe';

@Controller('deepseek')
export class DeepseekController {
  constructor(private readonly deepseekService: DeepseekService) {}

  @Post('evaluacion/:evaluacionId')
  generarEvaluacion(
    @Body() dto: EvaluacionDto,
    @Param('evaluacionId', ParseBigintIdPipe) evaluacionId: number,
  ) {
    return this.deepseekService.generarEvaluacion(dto, evaluacionId);
  }

  /** Chat de dudas del paciente */
  @Post('chat')
  chat(@Body() dto: ChatDto) {
    return this.deepseekService.chat(dto);
  }

  /** Saldo de la cuenta de DeepSeek */
  @Get('saldo')
  saldo() {
    return this.deepseekService.saldo();
  }
}
