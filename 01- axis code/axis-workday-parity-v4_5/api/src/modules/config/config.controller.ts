
// api/src/modules/config/config.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Entity = { code:string, name:string, country:string, currency:string, weekend:'fri_sat'|'sat_sun', timezone:string }
const entities: Entity[] = [{ code:'KSA', name:'Saudi HQ', country:'SA', currency:'SAR', weekend:'fri_sat', timezone:'Asia/Riyadh' }]
@Controller('config')
export class ConfigController{
  @Get('entities') list(){ return entities }
  @Post('entities/add') add(@Body() e:Entity){ entities.push(e); return { ok:true } }
}
