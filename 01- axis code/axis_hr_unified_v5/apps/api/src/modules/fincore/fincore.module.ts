
import { Module } from '@nestjs/common';
import { FinCoreController } from './fincore.controller';

@Module({
  controllers: [FinCoreController]
})
export class FinCoreModule {}
