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
import { Roles } from '../../common/decorators/roles.decorator';
import { Rol } from '../../common/enums/rol.enum';
import { ParseBigintIdPipe } from '../../common/pipes/parse-bigint-id.pipe';
import { DiagnosticosService } from './diagnosticos.service';
import { AsignarManifestacionesDto } from './dto/asignar-manifestaciones.dto';
import { CreateDiagnosticoDto } from './dto/create-diagnostico.dto';
import { UpdateDiagnosticoDto } from './dto/update-diagnostico.dto';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('diagnosticos')
export class DiagnosticosController {
  constructor(
    private readonly diagnosticosService: DiagnosticosService,
  ) {}

  @Post()
  create(@Body() createDiagnosticoDto: CreateDiagnosticoDto) {
    return this.diagnosticosService.create(createDiagnosticoDto);
  }

  @Get()
  findAll() {
    return this.diagnosticosService.findAll();
  }

  @Public()
  @Get('minimal')
  findAllWithRelationsCleaned() {
    return this.diagnosticosService.findAllWithRelationsCleaned();
  }

  @Public()
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.diagnosticosService.findOneWithRelations(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseBigintIdPipe) id: number,
    @Body() updateDiagnosticoDto: UpdateDiagnosticoDto,
  ) {
    return this.diagnosticosService.update(id, updateDiagnosticoDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseBigintIdPipe) id: number) {
    return this.diagnosticosService.remove(id);
  }

  @Post(':id/manifestaciones')
  asignarManifestaciones(
    @Param('id', ParseBigintIdPipe) id: string,
    @Body() dto: AsignarManifestacionesDto,
  ) {
    return this.diagnosticosService.asignarManifestaciones(Number(id), dto);
  }
}
