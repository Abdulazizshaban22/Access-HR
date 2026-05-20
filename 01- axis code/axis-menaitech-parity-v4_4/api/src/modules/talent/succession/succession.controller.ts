
// api/src/modules/talent/succession/succession.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Candidate = { employeeId:string, readiness:'now'|'6m'|'12m', notes?:string }
type Plan = { id:string, role:string, candidates:Candidate[] }
const plans: Plan[] = []
@Controller('talent/succession')
export class SuccessionController{
  @Get() all(){ return plans }
  @Post('plan') plan(@Body() p:Plan){ plans.push(p); return {ok:true} }
}
