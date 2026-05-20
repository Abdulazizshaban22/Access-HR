
// api/src/modules/servicedesk/tickets/tickets.controller.ts
import { Controller, Get, Post, Body, Query } from '@nestjs/common'
type Ticket = {
  id:string; subject:string; employeeId:string; channel?:'slack'|'teams'|'whatsapp'|'web';
  category?:string; priority?:'low'|'normal'|'high'|'urgent'; status:'new'|'in_progress'|'resolved'|'closed';
  assignee?:string; createdAt:string; updatedAt:string; slaMins?:number; tags?:string[]; messages?:{from:string, at:string, text:string}[]
}
const store: Ticket[] = []
@Controller('servicedesk/tickets')
export class TicketsController{
  @Get() all(@Query('status') status?:string){
    return store.filter(t=> !status or t.status===status).sort((a,b)=> (b.updatedAt||'').localeCompare(a.updatedAt||''))
  }
  @Post('create') create(@Body() t:Ticket){
    t.id = t.id || ('T' + Date.now())
    t.status = t.status || 'new'
    t.createdAt = new Date().toISOString()
    t.updatedAt = t.createdAt
    store.push(t)
    return { ok:true, id:t.id }
  }
  @Post('reply') reply(@Body() dto:{id:string, from:string, text:string}){
    const t = store.find(x=>x.id===dto.id); if(!t) return { ok:false, error:'not-found' }
    t.messages = t.messages || []
    t.messages.push({ from:dto.from, at:new Date().toISOString(), text:dto.text })
    t.updatedAt = new Date().toISOString()
    return { ok:true }
  }
  @Post('resolve') resolve(@Body() dto:{id:string, resolution:string}){
    const t = store.find(x=>x.id===dto.id); if(!t) return { ok:false }
    t.status = 'resolved'; t.updatedAt = new Date().toISOString()
    t.tags = (t.tags||[]).concat(['resolved'])
    return { ok:true, ticket:t }
  }
}
