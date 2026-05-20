
// gosi.module.ts
import { Module } from '@nestjs/common'
import { GosiService } from './gosi.service'
import { GosiController } from './gosi.controller'

@Module({
  controllers: [GosiController],
  providers: [GosiService],
})
export class GosiModule {}
