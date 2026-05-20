
// api/src/modules/talent/career-path/career.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Step = { title:string, skills:string[] }
type Career = { id:string, jobFamily:string, path: Step[] }
const paths: Career[] = []
@Controller('talent/career')
export class CareerController{
  @Get() all(){ return paths }
  @Post('define') define(@Body() c:Career){ paths.push(c); return {ok:true} }
}
