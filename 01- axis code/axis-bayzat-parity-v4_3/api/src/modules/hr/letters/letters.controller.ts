
// api/src/modules/hr/letters/letters.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
@Controller('hr/letters')
export class LettersController{
  @Post('generate')
  generate(@Body() dto: { type:'salary'|'employment'; employee:{ name:string; position:string; startDate:string; salary:number } }){
    const { type, employee } = dto
    const title = type==='salary' ? 'شهادة تعريف بالراتب' : 'خطاب إثبات عمل'
    const body = `${title}\n\nنفيد بأن السيد/ ${employee.name} يعمل بمسمى ${employee.position} منذ ${employee.startDate}. الراتب الأساسي: ${employee.salary} ريال.`
    // In production: render PDF (e.g., PDFKit) + signature
    return { ok:true, title, text: body, pdf: 'base64-...' }
  }
}
