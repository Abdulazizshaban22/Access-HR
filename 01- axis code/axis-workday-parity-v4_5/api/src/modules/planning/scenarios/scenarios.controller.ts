
// api/src/modules/planning/scenarios/scenarios.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Scenario = { id:string, name:string, baseHeadcount:number, hires:number, attritionPct:number, months:number }
const scenarios: Scenario[] = []
function run(s:Scenario){
  const monthlyAttr = s.attritionPct/12/100
  let hc = s.baseHeadcount; const series:number[] = []
  for(let m=1;m<=s.months;m++){ hc = hc * (1 - monthlyAttr) + s.hires/s.months; series.push(Math.round(hc)) }
  return series
}
@Controller('planning/scenarios')
export class ScenariosController{
  @Get() all(){ return scenarios }
  @Post('create') create(@Body() s:Scenario){ scenarios.push(s); return { ok:true, series: run(s) } }
  @Post('run') compute(@Body() s:Scenario){ return { ok:true, series: run(s) } }
}
