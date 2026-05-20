
// api/src/modules/goals/goals.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Goal = { id:string, employeeId:string, objective:string, krs:{key:string, target:number, actual?:number}[], alignTo?:string }
const goals: Goal[] = []
@Controller('goals')
export class GoalsController{
  @Get() all(){ return goals }
  @Post('create') create(@Body() g:Goal){ g.id='G'+Date.now(); goals.push(g); return {ok:true, id:g.id} }
  @Post('update-progress') update(@Body() dto:{ id:string, kr:string, actual:number }){
    const g = goals.find(x=>x.id===dto.id); if(!g) return { ok:false }
    const kr = g.krs.find(k=>k.key===dto.kr); if(kr) kr.actual=dto.actual
    return { ok:true, goal:g }
  }
}
