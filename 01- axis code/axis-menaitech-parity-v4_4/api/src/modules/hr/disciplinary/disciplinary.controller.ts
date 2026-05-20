
// api/src/modules/hr/disciplinary/disciplinary.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Case = { id:string, employeeId:string, type:'warning'|'violation', date:string, notes?:string, status:'open'|'closed' }
const store: Case[] = []
@Controller('hr/disciplinary')
export class DisciplinaryController{
  @Get() list(){ return store }
  @Post('create') create(@Body() c:Case){ store.push(c); return { ok:true } }
  @Post('close') close(@Body() dto:{id:string}){ const i = store.find(x=>x.id===dto.id); if(i){ i.status='closed'; return {ok:true} } return {ok:false} }
}
