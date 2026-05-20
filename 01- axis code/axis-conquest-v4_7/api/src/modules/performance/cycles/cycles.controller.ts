
// api/src/modules/performance/cycles/cycles.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Cycle = { id:string, name:string, from:string, to:string, status:'draft'|'open'|'calibration'|'closed' }
const cycles: Cycle[] = [{ id:'C1', name:'H1-2026', from:'2026-01-01', to:'2026-06-30', status:'draft' }]
@Controller('performance/cycles')
export class CyclesController{
  @Get() all(){ return cycles }
  @Post('open') open(@Body() dto:{ id:string }){ const c=cycles.find(x=>x.id===dto.id); if(!c) return {ok:false}; c.status='open'; return { ok:true } }
  @Post('calibrate') cal(@Body() dto:{ id:string }){ const c=cycles.find(x=>x.id===dto.id); if(!c) return {ok:false}; c.status='calibration'; return { ok:true } }
  @Post('close') close(@Body() dto:{ id:string }){ const c=cycles.find(x=>x.id===dto.id); if(!c) return {ok:false}; c.status='closed'; return { ok:true } }
}
