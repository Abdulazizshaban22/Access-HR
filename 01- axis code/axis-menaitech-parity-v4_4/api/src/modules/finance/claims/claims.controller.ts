
// api/src/modules/finance/claims/claims.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Claim = { id:string, employeeId:string, type:'expense'|'medical'|'other', amount:number, status:'draft'|'submitted'|'approved'|'rejected' }
const store: Claim[] = []
@Controller('finance/claims')
export class ClaimsController{
  @Get() all(){ return store }
  @Post('submit') submit(@Body() c:Claim){ c.status='submitted'; store.push(c); return {ok:true} }
  @Post('approve') approve(@Body() dto:{id:string}){ const c = store.find(x=>x.id===dto.id); if(c){ c.status='approved'; return {ok:true} } return {ok:false} }
}
