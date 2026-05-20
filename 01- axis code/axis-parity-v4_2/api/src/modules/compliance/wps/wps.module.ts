
// wps.module.ts
import { Module } from '@nestjs/common'
import { WpsService } from './wps.service'
import { WpsController } from './wps.controller'

@Module({
  controllers: [WpsController],
  providers: [WpsService],
})
export class WpsModule {}
