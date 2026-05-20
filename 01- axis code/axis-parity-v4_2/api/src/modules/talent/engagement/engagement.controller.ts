
import { Controller, Get, Post, Body } from '@nestjs/common'
@Controller('talent/engagement')
export class EngagementController {
  @Get('pulse') pulse(){ return [{id:'P1', question:'كيف تقيّم عبء العمل؟', scale:5}] }
  @Post('submit') submit(@Body() dto:any){ return { ok:true, status:'recorded' } }
}
