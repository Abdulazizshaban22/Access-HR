
import { Module } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { HolidaysController } from './holidays.controller';

@Module({
  controllers: [HolidaysController],
  providers: [PrismaService],
})
export class HolidaysModule {}
