
// api/src/modules/comp/cycles/comp.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'

type Band = 'below'|'at'|'above'
type Perf = 'P1'|'P2'|'P3'|'P4'|'P5' // 1=low, 5=top
type MatrixCell = { band:Band, perf:Perf, pct:number }  // recommended % increase
type Budget = { id:string, name:string, pool:number, currency:string }
type Rec = { employeeId:string, current:number, band:Band, perf:Perf, recommendedPct:number, recommendedAmount:number }

const defaultMatrix: MatrixCell[] = [
  { band:'below', perf:'P5', pct:6 }, { band:'below', perf:'P4', pct:5 }, { band:'below', perf:'P3', pct:4 }, { band:'below', perf:'P2', pct:3 }, { band:'below', perf:'P1', pct:0 },
  { band:'at',    perf:'P5', pct:5 }, { band:'at',    perf:'P4', pct:4 }, { band:'at',    perf:'P3', pct:3 }, { band:'at',    perf:'P2', pct:2 }, { band:'at',    perf:'P1', pct:0 },
  { band:'above', perf:'P5', pct:3 }, { band:'above', perf:'P4', pct:2 }, { band:'above', perf:'P3', pct:1 }, { band:'above', perf:'P2', pct:0 }, { band:'above', perf:'P1', pct:0 }
]

@Controller('comp/cycles')
export class CompCyclesController {
  @Get('matrix') matrix(){ return defaultMatrix }
  @Post('recommend')
  recommend(@Body() dto:{ employees:{ id:string, current:number, band:Band, perf:Perf }[], budget:Budget }){
    const recs: Rec[] = dto.employees.map(e=>{
      const cell = defaultMatrix.find(m=> m.band===e.band && m.perf===e.perf) || { pct:0 } as any
      const amount = Math.round(e.current * (cell.pct/100))
      return { employeeId:e.id, current:e.current, band:e.band, perf:e.perf, recommendedPct:cell.pct, recommendedAmount:amount }
    })
    const total = recs.reduce((a,r)=>a+r.recommendedAmount,0)
    const within = total <= dto.budget.pool
    return { ok:true, recs, total, withinBudget: within, budget: dto.budget }
  }
  @Post('approve') approve(@Body() dto:{ cycleId:string, approver:string }){ return { ok:true, cycleId:dto.cycleId, approver:dto.approver, status:'approved' } }
}
