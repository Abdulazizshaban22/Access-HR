
import { Module } from '@nestjs/common';
import { PdplController } from './pdpl.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [PdplController],
  providers: [PrismaService]
})
export class PdplModule {}
