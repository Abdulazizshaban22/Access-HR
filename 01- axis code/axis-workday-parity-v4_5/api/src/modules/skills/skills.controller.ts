
// api/src/modules/skills/skills.controller.ts
import { Controller, Get, Post, Body, Query } from '@nestjs/common'

type Skill = { id:string, name:string, synonyms?:string[], parents?:string[], children?:string[] }
const skills: Skill[] = [
  { id:'s_hr_ops', name:'HR Operations', synonyms:['HR Ops','عمليات الموارد البشرية'] },
  { id:'s_payroll', name:'Payroll', synonyms:['رواتب'] },
  { id:'s_analytics', name:'Analytics', synonyms:['تحليلات','BI'] },
  { id:'s_react', name:'React', synonyms:['ريأكت'] },
]

function sim(a:string,b:string){
  a=a.toLowerCase(); b=b.toLowerCase()
  let score = 0
  if(a===b) score=1
  else if(a.includes(b) || b.includes(a)) score=.7
  else{
    const sa = new Set(a.split(' ')), sb = new Set(b.split(' '))
    const inter = [...sa].filter(x=>sb.has(x)).length
    score = inter / Math.max(sa.size, sb.size)
  }
  return score
}

@Controller('skills')
export class SkillsController {
  @Get() list(){ return skills }
  @Post('add') add(@Body() s:Skill){ skills.push(s); return { ok:true } }

  @Post('infer-from-text')
  infer(@Body() dto:{ text:string }){
    // simplistic key-match; in prod use embeddings + pgvector + LLM
    const words = dto.text.toLowerCase().split(/\W+/)
    const hits = skills.map(s=>({ skill:s, score: Math.max(
      ...[s.name, ...(s.synonyms||[])].map(x=> Math.max(...words.map(w=>sim(w,x)))))
    })).filter(x=>x.score>0.45).sort((a,b)=>b.score-a.score)
    return hits.slice(0,10)
  }

  @Get('map')
  map(@Query('id') id:string){
    const s = skills.find(x=>x.id===id); if(!s) return { ok:false }
    return { ...s, related: skills.filter(x=>x.id!==id).map(x=>({ id:x.id, name:x.name, score: sim(s.name, x.name) })) }
  }
}
