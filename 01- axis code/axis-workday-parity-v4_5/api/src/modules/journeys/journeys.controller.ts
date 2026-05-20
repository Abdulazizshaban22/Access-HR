
// api/src/modules/journeys/journeys.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Step = { id:string, type:'task'|'content'|'approval', title:string, assignee?:string, dueDays?:number, payload?:any }
type Journey = { id:string, name:string, trigger:'onboarding'|'mobility'|'return_to_work'|'custom', steps:Step[] }
const journeys: Journey[] = [{
  id:'j_onboarding_basic', name:'Onboarding أساسي', trigger:'onboarding',
  steps:[
    { id:'s1', type:'content', title:'مرحبًا بك في Axis', payload:{html:'<h2>مرحبا</h2>'}},
    { id:'s2', type:'task', title:'توقيع العقد', assignee:'employee', dueDays:2 },
    { id:'s3', type:'task', title:'تفعيل البريد', assignee:'it', dueDays:1 },
    { id:'s4', type:'approval', title:'اعتماد الوصول', assignee:'manager', dueDays:1 }
  ]
}]
@Controller('journeys')
export class JourneysController{
  @Get() all(){ return journeys }
  @Post('create') create(@Body() j:Journey){ journeys.push(j); return { ok:true } }
  @Post('start') start(@Body() dto:{ journeyId:string, employeeId:string }){
    // In production: create assignments per step with due dates
    return { ok:true, instanceId: 'JX-'+Date.now(), journeyId: dto.journeyId, employeeId: dto.employeeId }
  }
}
