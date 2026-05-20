
// api/src/modules/payroll/retroactive/retro.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
@Controller('payroll/retro')
export class RetroController{
  // Calculates deltas for backdated changes (grade/promotion/allowance) and posts adjustments.
  @Post('calc') calc(@Body() dto:{from:string,to:string, changes:any[]}){
    // TODO: implement actual proration rules; placeholder returns sum of mock adjustments
    const total = (dto.changes||[]).reduce((a:any,c:any)=> a + (c.amount||0), 0)
    return { period:{from:dto.from,to:dto.to}, adjustments: dto.changes, total }
  }
}
