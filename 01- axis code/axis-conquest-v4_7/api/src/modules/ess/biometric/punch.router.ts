
// api/src/modules/ess/biometric/punch.router.ts
// Hook to reuse the v4.3 biometric connector (normalize punches to attendance events)
import { Controller, Post, Body } from '@nestjs/common'

type Punch = { deviceId:string, userCode:string, ts:string, type:'in'|'out' }
type Attendance = { employeeCode:string, timestamp:string, direction:'in'|'out', source:'biometric'|'geo' }

@Controller('ess/biometric')
export class PunchRouter {
  @Post('ingest') ingest(@Body() payload:{ punches:Punch[] }){
    const events: Attendance[] = (payload.punches||[]).map(p=> ({
      employeeCode: p.userCode, timestamp: p.ts, direction: p.type, source:'biometric'
    }))
    return { ok:true, events }
  }
}
