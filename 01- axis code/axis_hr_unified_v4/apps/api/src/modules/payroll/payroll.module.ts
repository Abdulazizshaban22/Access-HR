
import { Module } from '@nestjs/common';
import { WpsController } from './wps.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [WpsController],
  providers: [PrismaService]
})
export class PayrollModule {}
