
// api/src/modules/security/security.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type SoDRule = { id:string, name:string, conflict:['create_payroll','approve_payroll']|string[] }
const sod: SoDRule[] = [{ id:'r1', name:'Payroll Create vs Approve', conflict:['create_payroll','approve_payroll'] }]
type Audit = { id:string, actor:string, action:string, ts:string, resource?:string, meta?:any }
const audit: Audit[] = []

@Controller('security')
export class SecurityController{
  @Get('sod') rules(){ return sod }
  @Post('audit') add(@Body() a:Audit){ audit.push(a); return { ok:true } }
  @Get('audit') list(){ return audit.slice(-100) }
}
