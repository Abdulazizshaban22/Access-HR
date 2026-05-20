
// api/src/modules/hr/benefits/medical-claims/medical.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Med = { id:string, employeeId:string, provider:string, amount:number, status:'submitted'|'approved'|'rejected' }
const store: Med[] = []
@Controller('hr/benefits/medical-claims')
export class MedicalClaimsController{
  @Get() all(){ return store }
  @Post('submit') submit(@Body() m:Med){ m.status='submitted'; store.push(m); return {ok:true} }
  @Post('approve') approve(@Body() dto:{id:string}){ const x = store.find(s=>s.id===dto.id); if(x){ x.status='approved'; return {ok:true} } return {ok:false} }
}
