
// api/src/modules/performance/oneonones/oneonones.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Checkin = { id:string, employeeId:string, managerId:string, date:string, notes?:string, actionItems?:string[] }
const list: Checkin[] = []
@Controller('performance/1on1')
export class OneOnOneController{
  @Get() all(){ return list }
  @Post('log') log(@Body() c:Checkin){ c.id='CH'+Date.now(); list.push(c); return { ok:true, id:c.id } }
}
