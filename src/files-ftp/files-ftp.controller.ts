import {
  BadRequestException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Res,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FilesFtpService } from './files-ftp.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { Response } from 'express';
import { Public } from 'src/common/decorators/public.decorator';
import { MAX_TAMANO_BYTES } from 'src/common/pipes/archivos-validation.pipe';

@Controller('files-ftp')
export class FilesFtpController {
  constructor(private readonly filesFtpService: FilesFtpService) {}

  @Post('upload')
  @UseInterceptors(
      FileInterceptor('file', {
        limits: { fileSize: MAX_TAMANO_BYTES },
      }),
    )
  async upload(@UploadedFile() file: Express.Multer.File) {
    return this.filesFtpService.upload(file);
  }

  @Public()
  @Get(':filename/read')
  async read(
    @Param('filename') filename: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    const file = await this.filesFtpService.read(filename);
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
    const file = await this.filesFtpService.download(filename);
    res.type(filename);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return new StreamableFile(file);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string) {
    return this.filesFtpService.delete(id);
  }
}
