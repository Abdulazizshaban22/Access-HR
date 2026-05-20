
import { Controller, Get, Post, Body } from '@nestjs/common'
@Controller('talent/performance')
export class PerformanceController {
  @Get('cycles') cycles(){ return [{id:'C1', name:'H1-2026', status:'draft'}] }
  @Post('start') start(@Body() dto:any){ return { ok:true, cycleId:'C' + Date.now() } }
}
