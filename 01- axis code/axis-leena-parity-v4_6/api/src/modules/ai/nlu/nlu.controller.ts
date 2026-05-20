
// api/src/modules/ai/nlu/nlu.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
@Controller('ai/nlu')
export class NLUController{
  @Post('route') route(@Body() dto:{ text:string }){
    const t = dto.text || ''
    const intent = t.includes('إجاز') ? 'leave' : t.lower?.includes('salary') ? 'payroll' : (t.includes('راتب') ? 'payroll' : 'kb')
    return { intent }
  }
}
