import { Controller, Get, Post, Body, Patch, Param, Delete, HttpCode, UseInterceptors, UploadedFile, BadRequestException } from '@nestjs/common';
import { CatalogosService } from './catalogos.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { CatalogosJson } from './dto/catalogos.types';
import { memoryStorage } from 'multer';

@Controller('catalogos')
export class CatalogosController {
  constructor(private readonly catalogosService: CatalogosService) {}

  /**
   * POST /catalogos/importar
   * multipart/form-data, campo "file" = catalogos.json
   */
  @Post('importar')
  @HttpCode(200)
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  async importar(@UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Adjunta el archivo en el campo "file".');
    }
    let json: CatalogosJson;
    try {
      json = JSON.parse(file.buffer.toString('utf-8'));
    } catch {
      throw new BadRequestException('El archivo no es un JSON válido.');
    }
    return this.catalogosService.importar(json);
  }
}
