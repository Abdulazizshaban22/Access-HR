
// api/src/modules/ai/interviewer/interviewer.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
type Q = { id:string, text:string, weight?:number }
const bank = {
  general: ['عرّف بنفسك','ما أهم إنجاز حققته مؤخراً؟','ما أكثر ما يحفزك؟'],
  analytics: ['احكِ عن مشروع تحليلي قسته بنواتج ملموسة','كيف تتحقق من جودة البيانات؟'],
  frontend: ['كيف تختار بنية الحالة state في React؟','احكِ عن أداء الواجهة وكيف حسّنته؟']
}
@Controller('ai/interviewer')
export class InterviewerController{
  @Post('questions') questions(@Body() dto:{ role:string, skills?:string[] }){
    const base = bank.general.slice(0,2)
    const skillQs = (dto.skills||[]).flatMap(s=> bank[s as keyof typeof bank] || [])
    const qs: Q[] = [...base, ...skillQs].map((t,i)=> ({ id:'Q'+i, text:t, weight:1 }))
    return { ok:true, questions: qs }
  }
  @Post('summarize') summarize(@Body() dto:{ transcript:string }){
    // Lightweight heuristic summarizer; production should call Minutes/Whisper+LLM
    const parts = dto.transcript.split(/[.\n]/).filter(Boolean)
    const bullets = parts.slice(0,6).map(s=> ('• ' + s.strip()))
    const actionItems = parts.filter(p=> /سأ|سوف|أرسل|زوّد|تابع|حدد/.test(p)).slice(0,5)
    return { ok:true, summary: bullets, actionItems }
  }
}
