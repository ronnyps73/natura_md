import { Body, Controller, Get, Post, Param, Delete, UseInterceptors, UploadedFiles, Res, StreamableFile, HttpCode, HttpStatus } from '@nestjs/common';
import { ArchivosService } from './archivos.service';
import { FilesInterceptor } from '@nestjs/platform-express';
import { ArchivosValidationPipe, MAX_ARCHIVOS, MAX_TAMANO_BYTES } from 'src/common/pipes/archivos-validation.pipe';
import { Public } from 'src/common/decorators/public.decorator';
import { Response } from 'express';
import { CreateArchivoDto } from './dto/create-archivo.dto';

@Controller('archivos')
export class ArchivosController {
  constructor(private readonly archivosService: ArchivosService) {}

  @Post('upload')
  @UseInterceptors(
    FilesInterceptor('files', MAX_ARCHIVOS, {
      limits: { fileSize: MAX_TAMANO_BYTES, files: MAX_ARCHIVOS },
    }),
  )
  async upload(@UploadedFiles(ArchivosValidationPipe) files: Express.Multer.File[]) {
    return this.archivosService.upload(files);
  }

  @Public()
  @Get(':filename')
  async read(
    @Param('filename') filename: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const file = await this.archivosService.read(filename);
    res.type(filename);
    res.setHeader('Content-Disposition', `inline; filename="${filename}"`);
    return new StreamableFile(file);
  }

  @Public()
  @Get(':filename/download')
  async download(
    @Param('filename') filename: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const file = await this.archivosService.download(filename);
    res.type(filename);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return new StreamableFile(file);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string) {
    return this.archivosService.delete(id);
  }
}
