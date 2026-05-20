
import { Module } from '@nestjs/common';
import { CopilotController } from './copilot.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [CopilotController],
  providers: [PrismaService]
})
export class CopilotModule {}
