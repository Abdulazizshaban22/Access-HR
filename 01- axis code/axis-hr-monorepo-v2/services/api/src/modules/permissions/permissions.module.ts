import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { PermissionsService } from './permissions.service';
import { PermissionsController } from './permissions.controller';

@Module({
  controllers: [PermissionsController],
  providers: [PrismaService, PermissionsService]
})
export class PermissionsModule {}