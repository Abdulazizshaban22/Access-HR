
// api/src/modules/time/cost-centers/cost-centers.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type CC = { code:string, name:string, parent?:string }
const ccs: CC[] = []
@Controller('time/cost-centers')
export class CostCentersController{
  @Get() all(){ return ccs }
  @Post('create') create(@Body() c:CC){ ccs.push(c); return {ok:true} }
}
