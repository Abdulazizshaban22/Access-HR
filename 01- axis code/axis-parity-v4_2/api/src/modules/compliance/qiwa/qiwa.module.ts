
// qiwa.module.ts
import { Module } from '@nestjs/common'
import { QiwaService } from './qiwa.service'
import { QiwaController } from './qiwa.controller'

@Module({
  controllers: [QiwaController],
  providers: [QiwaService],
})
export class QiwaModule {}
