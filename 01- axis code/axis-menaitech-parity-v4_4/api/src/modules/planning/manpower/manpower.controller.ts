
// api/src/modules/planning/manpower/manpower.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type HeadcountPlan = { id:string, dept:string, month:string, planned:number, approved?:number }
const plans: HeadcountPlan[] = []
@Controller('planning/manpower')
export class ManpowerController{
  @Get() all(){ return plans }
  @Post('plan') plan(@Body() p:HeadcountPlan){ plans.push(p); return {ok:true} }
  @Post('approve') approve(@Body() dto:{id:string, approved:number}){ const p = plans.find(x=>x.id===dto.id); if(p){ p.approved=dto.approved; return {ok:true} } return {ok:false} }
}
