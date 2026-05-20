
// api/src/modules/performance/reviews/reviews.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Review = { id:string, cycleId:string, employeeId:string, managerId:string, rating?:number, feedback?:string, goals?:string[], oneOnOnes?:string[] }
const reviews: Review[] = []
@Controller('performance/reviews')
export class ReviewsController{
  @Get() all(){ return reviews }
  @Post('start') start(@Body() r:Review){ r.id='R'+Date.now(); reviews.push(r); return { ok:true, id:r.id } }
  @Post('rate') rate(@Body() dto:{ id:string, rating:number, feedback?:string }){ const r=reviews.find(x=>x.id===dto.id); if(!r) return {ok:false}; r.rating=dto.rating; r.feedback=dto.feedback; return { ok:true } }
}
