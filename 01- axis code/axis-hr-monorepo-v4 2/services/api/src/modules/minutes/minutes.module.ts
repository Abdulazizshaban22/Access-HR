import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { MinutesService } from './minutes.service';
import { MinutesController } from './minutes.controller';

@Module({
  controllers: [MinutesController],
  providers: [PrismaService, MinutesService],
})
export class MinutesModule {}
