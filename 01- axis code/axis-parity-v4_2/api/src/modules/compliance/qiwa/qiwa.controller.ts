
// qiwa.controller.ts
import { Controller, Get, Post, Body, Query } from '@nestjs/common'
import { QiwaService } from './qiwa.service'

@Controller('compliance/qiwa')
export class QiwaController {
  constructor(private svc: QiwaService){}

  @Get('health') health(){ return { ok:true, name: 'qiwa' } }

  // sandbox endpoints
  @Post('sandbox') sandbox(@Body() payload:any){ return this.svc.sandbox(payload) }

  // status / checks
  @Get('status') status(@Query('employeeId') employeeId:string){ return this.svc.status(employeeId) }
}
