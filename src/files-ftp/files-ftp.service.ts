import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import SftpClient from 'ssh2-sftp-client';
import { randomUUID } from 'node:crypto';
import { FtpUploadResult } from './interfaces/ftp-upload-result.interface';

@Injectable()
export class FilesFtpService {
  private readonly config = {
    host: process.env.SFTP_HOST,
    port: Number(process.env.SFTP_PORT ?? 22),
    username: process.env.SFTP_USER,
    password: process.env.SFTP_PASSWORD,
    basePath: process.env.SFTP_BASE_PATH,
    readyTimeout: 20000,
  };

  constructor(private readonly sftp: SftpClient) {}

  async upload(file: Express.Multer.File): Promise<FtpUploadResult> {
    if (!file) throw new BadRequestException('Debe seleccionar un archivo');

    const { basePath, ...credentials } = this.config;
    const extension = file.originalname.split('.').pop()?.toLowerCase() ?? '';
    const filename = extension ? `${randomUUID()}.${extension}` : randomUUID();
    this.validateFilename(filename);
    const remotePath = `${basePath}/${filename}`;

    try {
      await this.sftp.connect(credentials);
      await this.sftp.put(file.buffer, remotePath);
      return {
        filename,
        extension,
        originalName: file.originalname,
        path: remotePath,
        mimeType: file.mimetype,
        size: file.size,
      };
    } finally {
      await this.sftp.end();
    }
  }

  async read(filename: string): Promise<Buffer> {
    this.validateFilename(filename);
    const { basePath, ...credentials } = this.config;
    const remotePath = `${basePath}/${filename}`;

    try {
      await this.sftp.connect(credentials);
      const exists = await this.sftp.exists(remotePath);

      if (!exists) {
        throw new NotFoundException('Archivo no encontrado');
      }

      const content = await this.sftp.get(remotePath);

      if (!Buffer.isBuffer(content)) {
        throw new BadRequestException('No se pudo leer el archivo');
      }

      return content;
    } finally {
      await this.sftp.end();
    }
  }

  async download(filename: string): Promise<Buffer> {
    return this.read(filename);
  }

  async delete(filename: string) {
    this.validateFilename(filename);
    const { basePath, ...credentials } = this.config;
    const remotePath = `${basePath}/${filename}`;

    try {
      await this.sftp.connect(credentials);
      const exists = await this.sftp.exists(remotePath);
      if (!exists) throw new NotFoundException('Archivo no encontrado');
      await this.sftp.delete(remotePath);
    } finally {
      await this.sftp.end();
    }
  }

  private validateFilename(filename: string): void {
    if (
      !filename.trim() ||
      filename === '.' ||
      filename === '..' ||
      filename.includes('/') ||
      filename.includes('\\') ||
      filename.includes('\0')
    ) {
      throw new BadRequestException('Nombre de archivo inválido');
    }
  }
}
