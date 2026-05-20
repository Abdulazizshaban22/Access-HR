import { Module } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { ScimController } from './scim.controller';

@Module({
  controllers: [ScimController],
  providers: [PrismaService],
})
export class ScimModule {}
