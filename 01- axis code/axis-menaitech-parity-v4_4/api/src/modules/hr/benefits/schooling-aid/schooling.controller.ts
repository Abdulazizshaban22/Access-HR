
// api/src/modules/hr/benefits/schooling-aid/schooling.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Schooling = { id:string, employeeId:string, childName:string, school:string, amount:number, status:'requested'|'approved'|'rejected' }
const store: Schooling[] = []
@Controller('hr/benefits/schooling')
export class SchoolingController{
  @Get() all(){ return store }
  @Post('request') request(@Body() r:Schooling){ r.status='requested'; store.push(r); return {ok:true} }
  @Post('approve') approve(@Body() dto:{id:string}){ const x = store.find(s=>s.id===dto.id); if(x){ x.status='approved'; return {ok:true} } return {ok:false} }
}
