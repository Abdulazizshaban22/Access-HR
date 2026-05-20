import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { LeavesService } from './leaves.service';
import { LeavesController } from './leaves.controller';

@Module({
  controllers: [LeavesController],
  providers: [PrismaService, LeavesService]
})
export class LeavesModule {}