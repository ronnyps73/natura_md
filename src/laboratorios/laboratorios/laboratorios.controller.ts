import { Controller, Get, Post, Body, Patch, Param, Delete, UseInterceptors, UploadedFiles } from '@nestjs/common';
import { LaboratoriosService } from './laboratorios.service';
import { CreateLaboratorioDto } from './dto/create-laboratorio.dto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ArchivosValidationPipe, MAX_ARCHIVOS, MAX_TAMANO_BYTES } from 'src/common/pipes/archivos-validation.pipe';
import { ParseBigintIdPipe } from 'src/common/pipes/parse-bigint-id.pipe';

@Controller('laboratorios')
export class LaboratoriosController {
  constructor(private readonly laboratoriosService: LaboratoriosService) {}

  @Post()
  @UseInterceptors(
    FilesInterceptor('files', MAX_ARCHIVOS, {
      limits: { fileSize: MAX_TAMANO_BYTES, files: MAX_ARCHIVOS },
    }),
  )
  create(
    @Body() createLaboratorioDto: CreateLaboratorioDto,
    @UploadedFiles(ArchivosValidationPipe) files: Express.Multer.File[]
  ) {
    return this.laboratoriosService.create(createLaboratorioDto, files);
  }

  @Get()
  findAll() {
    return this.laboratoriosService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseBigintIdPipe) id: string) {
    return this.laboratoriosService.findOne(id);
  }
}
