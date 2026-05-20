
// gosi.controller.ts
import { Controller, Get, Post, Body, Query } from '@nestjs/common'
import { GosiService } from './gosi.service'

@Controller('compliance/gosi')
export class GosiController {
  constructor(private svc: GosiService){}

  @Get('health') health(){ return { ok:true, name: 'gosi' } }

  // sandbox endpoints
  @Post('sandbox') sandbox(@Body() payload:any){ return this.svc.sandbox(payload) }

  // status / checks
  @Get('status') status(@Query('employeeId') employeeId:string){ return this.svc.status(employeeId) }
}
