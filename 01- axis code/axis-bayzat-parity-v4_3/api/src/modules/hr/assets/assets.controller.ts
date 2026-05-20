
// api/src/modules/hr/assets/assets.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Asset = { id:string, name:string, serial?:string, assignedTo?:string, status:'in_stock'|'assigned'|'lost'|'retired' }
const store: Asset[] = []
@Controller('hr/assets')
export class AssetsController{
  @Get() all(){ return store }
  @Post('create') create(@Body() a:Asset){ store.push(a); return { ok:true } }
  @Post('assign') assign(@Body() dto:{id:string, employeeId:string}){
    const a = store.find(x=>x.id===dto.id); if(!a) return { ok:false, error:'not-found' }
    a.assignedTo = dto.employeeId; a.status = 'assigned'; return { ok:true, asset:a }
  }
}
