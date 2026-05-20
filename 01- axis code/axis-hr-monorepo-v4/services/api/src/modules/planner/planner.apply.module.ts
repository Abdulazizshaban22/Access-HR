
import { Module } from '@nestjs/common';
import { PlannerApplyController } from './planner.apply.controller';
import { PrismaService } from '../../prisma.service';

@Module({ controllers: [PlannerApplyController], providers: [PrismaService] })
export class PlannerApplyModule {}
