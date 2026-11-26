import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ParseBigintIdPipe } from '../../common/pipes/parse-bigint-id.pipe';
import { ConsultasService } from './consultas.service';
import { AddItemsDiagnosticoConsultaDto } from './dto/add-items-diagnostico-consulta.dto';
import { AddDiagnosticosConsultaDto } from './dto/add-diagnosticos-consulta.dto';
import { CreateConsultaDto } from './dto/create-consulta.dto';
import { UpdateConsultaDto } from './dto/update-consulta.dto';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('consultas')
export class ConsultasController {
  constructor(private readonly consultasService: ConsultasService) {}

  @Post()
  create(@Body() createConsultaDto: CreateConsultaDto) {
    return this.consultasService.create(createConsultaDto);
  }

  @Post(':consultaId/diagnosticos')
  addDiagnosticos(
    @Param('consultaId', ParseBigintIdPipe) consultaId: string,
    @Body() dto: AddDiagnosticosConsultaDto,
  ) {
    return this.consultasService.addDiagnosticos(consultaId, dto);
  }

  @Post(':consultaId/diagnosticos/:diagnosticoId/manifestaciones')
  addManifestacionesToEvaluacion(
    @Param('consultaId', ParseBigintIdPipe) consultaId: string,
    @Param('diagnosticoId', ParseBigintIdPipe) diagnosticoId: string,
    @Body() dto: AddItemsDiagnosticoConsultaDto,
  ) {
    return this.consultasService.addManifestacionesToEvaluacion(
      consultaId,
      diagnosticoId,
      dto,
    );
  }

  @Get()
  findAll() {
    return this.consultasService.findAll();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseBigintIdPipe) id: string) {
    return this.consultasService.findOne(id);
  }

  @Public()
  @Get(':id/relations')
  findOneWithRelations(@Param('id', ParseBigintIdPipe) id: string) {
    return this.consultasService.findOneWithRelations(id);
  }

  @Public()
  @Get(':id/evaluaciones')
  findOneWithEvaluaciones(@Param('id', ParseBigintIdPipe) id: string) {
    return this.consultasService.findOneWithEvaluaciones(id);
  }

  @Public()
  @Get(':id/minimal')
  findOneMinimal(@Param('id', ParseBigintIdPipe) id: string) {
    return this.consultasService.findOneWithRelationsMinimal(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseBigintIdPipe) id: string,
    @Body() updateConsultaDto: UpdateConsultaDto,
  ) {
    return this.consultasService.update(id, updateConsultaDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseBigintIdPipe) id: string) {
    return this.consultasService.remove(id);
  }
}
