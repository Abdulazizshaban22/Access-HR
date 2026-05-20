
import { Module } from '@nestjs/common';
import { InsightsController } from './insights.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [InsightsController],
  providers: [PrismaService]
})
export class InsightsModule {}
