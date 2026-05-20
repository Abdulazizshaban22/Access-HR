
// api/src/modules/servicedesk/analytics/analytics.controller.ts
import { Controller, Get } from '@nestjs/common'
// In-memory counters for demo
let created=0, resolved=0, deflected=0
export function bump(kind:'created'|'resolved'|'deflected'){ if(kind==='created') created++; if(kind==='resolved') resolved++; if(kind==='deflected') deflected++ }
@Controller('servicedesk/analytics')
export class AnalyticsController{
  @Get() kpis(){
    const deflectionRate = created? Math.round(deflected/created*100):0
    return { created, resolved, deflected, deflectionRate }
  }
}
