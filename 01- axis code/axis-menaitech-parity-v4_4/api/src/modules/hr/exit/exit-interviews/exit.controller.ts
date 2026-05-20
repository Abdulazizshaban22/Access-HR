
// api/src/modules/hr/exit/exit-interviews/exit.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Exit = { id:string, employeeId:string, reason:string, rating?:number, comments?:string, checklist?:string[] }
const store: Exit[] = []
@Controller('hr/exit/interviews')
export class ExitInterviewsController{
  @Get() all(){ return store }
  @Post('create') create(@Body() e:Exit){ store.push(e); return {ok:true} }
}
