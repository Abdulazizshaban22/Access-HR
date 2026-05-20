
import { Module } from '@nestjs/common';
import { HrController } from './hr.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [HrController],
  providers: [PrismaService]
})
export class HrModule {}
