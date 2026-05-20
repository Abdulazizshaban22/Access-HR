
// ats.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
@Controller('talent/ats')
export class ATSController {
  @Get('jobs') jobs(){ return [{id:'J1', title:'HR Generalist'}] }
  @Post('apply') apply(@Body() dto:any){ return { ok:true, id:'APP-' + Date.now() } }
}
