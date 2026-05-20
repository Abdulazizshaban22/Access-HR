
// api/src/modules/listening/listening.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Pulse = { id:string, question:string, scale:number, driver?:string }
const bank: Pulse[] = [
  { id:'p1', question:'أشعر بأن صوتي مسموع', scale:5, driver:'voice' },
  { id:'p2', question:'لدي الأدوات المناسبة لأداء عملي', scale:5, driver:'enablement' },
  { id:'p3', question:'أهدافي واضحة', scale:5, driver:'alignment' },
  { id:'p4', question:'توازني بين العمل والحياة جيد', scale:5, driver:'wellbeing' },
  { id:'p5', question:'أتلقى التقدير المناسب', scale:5, driver:'recognition' },
]
type Answer = { employeeId:string, qid:string, score:number, ts:string }
const answers: Answer[] = []
@Controller('listening')
export class ListeningController{
  @Get('pulse-bank') pulses(){ return bank }
  @Post('answer') submit(@Body() a:Answer){ answers.push(a); return { ok:true } }
  @Get('drivers') drivers(){
    const by = new Map<string,{sum:number,count:number}>()
    for(const a of answers){
      const d = bank.find(b=>b.id===a.qid)?.driver || 'other'
      const k = d; if(!by.has(k)) by.set(k,{sum:0,count:0}); const s = by.get(k)!; s.sum+=a.score; s.count++
    }
    return [...by.entries()].map(([driver,v])=>({ driver, avg: v.count? (v.sum/v.count):0 }))
  }
}
