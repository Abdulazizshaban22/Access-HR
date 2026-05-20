
// api/src/modules/payroll/salary-scales/salary-scales.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Scale = { id:string, name:string, grades:{grade:string, min:number, mid:number, max:number}[] }
const scales: Scale[] = []
@Controller('payroll/salary-scales')
export class SalaryScalesController{
  @Get() all(){ return scales }
  @Post('create') create(@Body() s:Scale){ scales.push(s); return {ok:true} }
}
