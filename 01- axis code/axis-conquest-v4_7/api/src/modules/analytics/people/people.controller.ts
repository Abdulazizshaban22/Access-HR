
// api/src/modules/analytics/people/people.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type KPI = { id:string, title:string, value:number, delta?:number }
type Emp = { id:string, dept:string, tenureMonths:number, age:number, commuteKm:number, overtimeHrs:number, satisfaction:number, lastPromotionMonths:number, salaryBand:'below'|'at'|'above' }
const SAMPLE: Emp[] = [
  { id:'E1', dept:'Sales', tenureMonths:16, age:29, commuteKm:12, overtimeHrs:8, satisfaction:3.2, lastPromotionMonths:14, salaryBand:'at' },
  { id:'E2', dept:'IT', tenureMonths:48, age:34, commuteKm:3, overtimeHrs:2, satisfaction:4.4, lastPromotionMonths:8, salaryBand:'below' },
  { id:'E3', dept:'HR', tenureMonths:8, age:26, commuteKm:25, overtimeHrs:12, satisfaction:2.7, lastPromotionMonths:24, salaryBand:'below' }
]

@Controller('analytics/people')
export class PeopleAnalyticsController{
  @Get('kpis') kpis():KPI[]{
    return [
      { id:'headcount', title:'عدد الموظفين', value: 256 },
      { id:'turnover_12m', title:'الدوران خلال 12 شهر', value: 12, delta: -2 },
      { id:'absence_rate', title:'معدل الغياب', value: 3.1, delta: -0.4 },
      { id:'engagement', title:'مؤشر المشاركة', value: 71, delta: +3 }
    ]
  }
  @Post('attrition/predict') predict(@Body() dto:{ employees?:Emp[] }){
    const data = dto.employees || SAMPLE
    // Simple additive risk model (placeholder); production: ML + SHAP
    const out = data.map(e=>{
      let risk = 0
      if(e.satisfaction < 3.0) risk += 0.35
      if(e.tenureMonths < 12) risk += 0.2
      if(e.overtimeHrs > 10) risk += 0.15
      if(e.salaryBand==='below') risk += 0.1
      if(e.lastPromotionMonths > 18) risk += 0.1
      const reasons:string[] = []
      if(e.satisfaction < 3.0) reasons.push('رضا منخفض')
      if(e.tenureMonths < 12) reasons.push('مدة خدمة قصيرة')
      if(e.overtimeHrs > 10) reasons.push('ساعات إضافية مرتفعة')
      if(e.salaryBand==='below') reasons.push('أجر دون النطاق')
      if(e.lastPromotionMonths > 18) reasons.push('ترقية متأخرة')
      return { id:e.id, dept:e.dept, risk: Math.min(0.95, Number(risk.toFixed(2))), reasons }
    })
    return { ok:true, predictions: out }
  }
}
