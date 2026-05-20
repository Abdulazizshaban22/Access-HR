import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { PlannerService } from './planner.service';
import { PlannerController } from './planner.controller';

@Module({
  controllers: [PlannerController],
  providers: [PrismaService, PlannerService],
})
export class PlannerModule {}
