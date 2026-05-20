
import { Module } from '@nestjs/common';
import { MarketController } from './market.controller';
import { PrismaService } from '../prisma.service';

@Module({
  controllers: [MarketController],
  providers: [PrismaService]
})
export class MarketModule {}
