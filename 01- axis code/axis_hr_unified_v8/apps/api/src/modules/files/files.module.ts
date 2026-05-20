
import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { FilesController } from './files.controller';
import { MinioService } from './minio.service';

@Module({
  controllers: [FilesController],
  providers: [PrismaService, MinioService],
  exports: [MinioService]
})
export class FilesModule {}
