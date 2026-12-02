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
import { CreateEvaluacionDto } from './dto/create-evaluacion.dto';
import { UpdateEvaluacionDto } from './dto/update-evaluacion.dto';
import { EvaluacionesService } from './evaluaciones.service';

@Controller('evaluaciones')
export class EvaluacionesController {
  constructor(private readonly evaluacionesService: EvaluacionesService) {}

  @Post()
  create(@Body() dto: CreateEvaluacionDto) {
    return this.evaluacionesService.create(dto);
  }

  @Get()
  findAll() {
    return this.evaluacionesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseBigintIdPipe) id: number) {
    return this.evaluacionesService.findOne(id);
  }

  @Get(':id/productos')
  findOneWithProducts(@Param('id', ParseBigintIdPipe) id: number) {
    return this.evaluacionesService.findOneWithProducts(id);
  }

  @Get(':id/diagnostico')
  findOneWithDiagnostico(@Param('id', ParseBigintIdPipe) id: number) {
    return this.evaluacionesService.findOneWithDiagnostico(id);
  }

  @Get(':id/tratamientos')
  findOneWithTratamientos(@Param('id', ParseBigintIdPipe) id: number) {
    return this.evaluacionesService.findOneWithTratamientos(id);
  }

  @Get(':id/planes')
  findOneWithPlanes(@Param('id', ParseBigintIdPipe) id: number) {
    return this.evaluacionesService.findOneWithPlanes(id);
  }

  @Get(':id/relations')
  findOneWithRelations(@Param('id', ParseBigintIdPipe) id: number) {
    return this.evaluacionesService.findOneWithRelations(id);
  }

  @Get(':id/minimal')
  findOneWithRelationsMinimalAll(@Param('id', ParseBigintIdPipe) id: number) {
    return this.evaluacionesService.findOneWithRelationsMinimalAll(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseBigintIdPipe) id: number,
    @Body() dto: UpdateEvaluacionDto,
  ) {
    return this.evaluacionesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseBigintIdPipe) id: number) {
    return this.evaluacionesService.remove(id);
  }
}
