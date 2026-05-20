
// wps.controller.ts
import { Controller, Get, Post, Body, Query } from '@nestjs/common'
import { WpsService } from './wps.service'

@Controller('compliance/wps')
export class WpsController {
  constructor(private svc: WpsService){}

  @Get('health') health(){ return { ok:true, name: 'wps' } }

  // sandbox endpoints
  @Post('sandbox') sandbox(@Body() payload:any){ return this.svc.sandbox(payload) }

  // status / checks
  @Get('status') status(@Query('employeeId') employeeId:string){ return this.svc.status(employeeId) }
}
