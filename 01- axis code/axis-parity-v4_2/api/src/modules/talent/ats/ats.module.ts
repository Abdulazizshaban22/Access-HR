
import { Module } from '@nestjs/common'
import { ATSController } from './ats.controller'
@Module({ controllers:[ATSController] })
export class ATSModule {}
