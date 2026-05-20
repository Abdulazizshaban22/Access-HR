
// api/src/modules/time/timesheets/timesheets.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Row = { id:string, employeeId:string, project?:string, costCenter?:string, date:string, hours:number, notes?:string }
const rows: Row[] = []
@Controller('time/timesheets')
export class TimesheetsController{
  @Get() all(){ return rows }
  @Post('add') add(@Body() r:Row){ rows.push(r); return {ok:true} }
}
