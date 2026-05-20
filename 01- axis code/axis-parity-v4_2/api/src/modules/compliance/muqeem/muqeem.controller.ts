
// muqeem.controller.ts
import { Controller, Get, Post, Body, Query } from '@nestjs/common'
import { MuqeemService } from './muqeem.service'

@Controller('compliance/muqeem')
export class MuqeemController {
  constructor(private svc: MuqeemService){}

  @Get('health') health(){ return { ok:true, name: 'muqeem' } }

  // sandbox endpoints
  @Post('sandbox') sandbox(@Body() payload:any){ return this.svc.sandbox(payload) }

  // status / checks
  @Get('status') status(@Query('employeeId') employeeId:string){ return this.svc.status(employeeId) }
}
