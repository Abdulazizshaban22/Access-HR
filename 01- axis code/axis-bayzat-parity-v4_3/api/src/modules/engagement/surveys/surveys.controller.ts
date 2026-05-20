
// api/src/modules/engagement/surveys/surveys.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
type Q = { text:string, scale?: number }
@Controller('engagement/surveys')
export class SurveysController {
  @Post('generate')
  generate(@Body() dto: { topic:string, count?:number, anonymous?:boolean, segments?:string[] }){
    const base = dto.topic || 'تجربة الموظف'
    const n = dto.count ?? 5
    const qs: Q[] = []
    const bank = [
      `ما مدى رضاك عن التواصل داخل الفريق؟`,
      `هل تتوفر لك الأدوات اللازمة لإتمام عملك؟`,
      `ما مدى وضوح أهدافك لهذا الربع؟`,
      `قيّم توازنك بين العمل والحياة.`,
      `هل تشعر بأن رأيك مسموع؟`,
      `كيف تقيّم التدريب المتاح لك؟`
    ]
    for(let i=0;i<n;i++){ qs.push({ text: bank[i%bank.length].replace('التواصل', base), scale:5 }) }
    return { anonymous: !!dto.anonymous, segments: dto.segments||[], questions: qs }
  }
}
