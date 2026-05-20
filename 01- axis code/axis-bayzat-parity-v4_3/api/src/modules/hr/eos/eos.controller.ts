
// api/src/modules/hr/eos/eos.controller.ts
import { Controller, Post, Body } from '@nestjs/common'

type Input = { basic:number, years:number, months?:number, days?:number, reason:'termination'|'resignation', contract:'limited'|'unlimited' }
@Controller('hr/eos')
export class EOSController{
  @Post('calculate')
  calc(@Body() i: Input){
    const y = i.years + (i.months||0)/12 + (i.days||0)/365
    let base = 0
    const first = Math.min(y,5)
    const rest = Math.max(0, y-5)
    base = (first * 0.5 * i.basic) + (rest * 1.0 * i.basic)
    // resignation reductions (generalized; confirm per policy)
    let factor = 1
    if(i.reason==='resignation'){
      if(y < 2) factor = 0
      else if(y >=2 && y <5) factor = 1/3
      else if(y >=5 && y <10) factor = 2/3
      else factor = 1
    }
    const amount = Math.max(0, Math.round(base * factor))
    return { amount, years: y, firstYears: first, laterYears: rest, factor, disclaimer: 'نتيجة تقديرية بناءً على قواعد عامة؛ الرجاء التأكد من سياسة المنشأة وحاسبة HRSD.' }
  }
}
