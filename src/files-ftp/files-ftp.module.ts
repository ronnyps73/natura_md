import { Module } from '@nestjs/common';
import SftpClient from 'ssh2-sftp-client';
import { FilesFtpService } from './files-ftp.service';
import { FilesFtpController } from './files-ftp.controller';

@Module({
  controllers: [FilesFtpController],
  providers: [
    FilesFtpService,
    {
      provide: SftpClient,
      useFactory: () => new SftpClient(),
    },
  ],
  exports: [FilesFtpService],
})
export class FilesFtpModule {}
