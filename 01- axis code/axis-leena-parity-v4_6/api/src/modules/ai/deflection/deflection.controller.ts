
// api/src/modules/ai/deflection/deflection.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
type Article = { id:string; title:string; body:string; locale:string }
const kb: Article[] = [
  { id:'a_leave', title:'طريقة تقديم طلب إجازة', body:'ادخل على صفحة الإجازات من بوابة الموظف ثم اختر نوع الإجازة...', locale:'ar' },
  { id:'a_wps', title:'ما هو ملف حماية الأجور WPS؟', body:'ملف تبويب TXT يُرفع إلى مُدد وفق المواصفة...', locale:'ar' },
  { id:'a_payroll', title:'موعد نزول الرواتب', body:'يكون عادة في اليوم 27 ميلادي ما لم يصادف عطلة...', locale:'ar' },
]
function score(q:string, a:Article){
  const s = (q.toLowerCase().split(/\W+/)||[]); const t = (a.title + ' ' + a.body).toLowerCase().split(/\W+/)
  const overlap = s.filter(x=> t.includes(x)).length
  return overlap / Math.max(1, s.length)
}
@Controller('ai/deflection')
export class DeflectionController{
  @Post('answer') answer(@Body() dto:{ text:string, locale?:string, threshold?:number }){
    const th = dto.threshold ?? 0.25
    const ranked = kb.map(a=> ({ article:a, score: score(dto.text, a) })).sort((a,b)=> b.score-a.score)
    const top = ranked[0]
    if(top && top.score >= th){
      return { deflected:true, answer: { title: top.article.title, excerpt: top.article.body.slice(0,220) }, score: top.score }
    }
    return { deflected:false }
  }
}
