import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { DelegationsService } from './delegations.service';
import { DelegationsController } from './delegations.controller';

@Module({
  controllers: [DelegationsController],
  providers: [PrismaService, DelegationsService]
})
export class DelegationsModule {}