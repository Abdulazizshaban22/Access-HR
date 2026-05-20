
// api/src/modules/talent/marketplace/marketplace.controller.ts
import { Controller, Get, Post, Body, Query } from '@nestjs/common'

type Skill = { id:string, name:string, weight?:number }
type Employee = { id:string, name:string, skills: Skill[], aspirations?:string[] }
type Opportunity = { id:string, title:string, type:'project'|'gig'|'role'|'mentorship', skills: Skill[], dept?:string, location?:string }

// In-memory demo data
const EMP: Employee[] = [
  { id:'E1', name:'Sara', skills:[{id:'s_react', name:'React', weight:0.9}, {id:'s_hr', name:'HR Ops', weight:0.6}], aspirations:['analytics'] },
  { id:'E2', name:'Khalid', skills:[{id:'s_python', name:'Python', weight:0.8}, {id:'s_analytics', name:'Analytics', weight:0.7}] }
]
const OPS: Opportunity[] = [
  { id:'O1', title:'People Analytics Dashboard', type:'project', skills:[{id:'s_analytics', name:'Analytics', weight:1},{id:'s_sql', name:'SQL', weight:0.7}] , dept:'HR', location:'Riyadh' },
  { id:'O2', title:'HRIS Implementation PM', type:'role', skills:[{id:'s_hr', name:'HR Ops', weight:1},{id:'s_pm', name:'Project Mgmt', weight:0.6}] , dept:'HR', location:'Remote' },
  { id:'O3', title:'Mentorship: Frontend', type:'mentorship', skills:[{id:'s_react', name:'React', weight:1}] , dept:'IT', location:'Remote' }
]

function jaccard(a:Set<string>, b:Set<string>){
  const inter = new Set([...a].filter(x=>b.has(x))).size
  const union = new Set([...a, ...b]).size
  return union? inter/union : 0
}

function scoreEmployeeToOpp(e:Employee, o:Opportunity){
  const es = new Set(e.skills.map(s=>s.id))
  const os = new Set(o.skills.map(s=>s.id))
  const base = jaccard(es, os)
  const weightBoost = o.skills.reduce((acc, sk)=> acc + ((e.skills.find(s=>s.id===sk.id)?.weight||0) * (sk.weight||1)), 0) / Math.max(1,o.skills.length)
  const aspire = (e.aspirations||[]).some(a=> o.title.toLowerCase().includes(a.toLowerCase())) ? 0.05 : 0
  const score = Math.min(1, base*0.6 + weightBoost*0.35 + aspire)
  const reasons = []
  const matched = o.skills.filter(sk=> e.skills.find(es=>es.id===sk.id))
  if(matched.length) reasons.push(`مطابقة مهارات: ${matched.map(m=>m.name).join(', ')}`)
  if(aspire>0) reasons.push('متوافق مع الطموح المهني')
  if(base<0.3) reasons.push('فجوات مهارية مقترحة: ' + o.skills.filter(sk=> !e.skills.find(es=>es.id===sk.id)).map(x=>x.name).join(', '))
  return { score: Number(score.toFixed(3)), reasons }
}

@Controller('talent/marketplace')
export class MarketplaceController {
  @Get('opportunities') list(@Query('type') type?:string){ return OPS.filter(o=> !type || o.type===type) }
  @Post('match') match(@Body() dto:{ employeeId:string }){
    const e = EMP.find(x=>x.id===dto.employeeId); if(!e) return { ok:false, error:'employee-not-found' }
    const ranked = OPS.map(o=> ({ opportunity:o, ...scoreEmployeeToOpp(e,o) })).sort((a,b)=> b.score - a.score)
    return { ok:true, employee:e, matches: ranked }
  }
  @Post('what-if') whatIf(@Body() dto:{ employeeId:string, addSkills?:string[] }){
    const e = JSON.parse(JSON.stringify(EMP.find(x=>x.id===dto.employeeId)))
    if(!e) return { ok:false }
    for(const s of dto.addSkills||[]){ e.skills.push({id:s, name:s}) }
    const ranked = OPS.map(o=> ({ opportunity:o, ...scoreEmployeeToOpp(e,o) })).sort((a,b)=> b.score - a.score)
    return { ok:true, employee:e, matches: ranked }
  }
}
