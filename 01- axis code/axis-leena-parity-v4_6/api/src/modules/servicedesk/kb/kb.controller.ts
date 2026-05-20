
// api/src/modules/servicedesk/kb/kb.controller.ts
import { Controller, Get, Post, Body, Query } from '@nestjs/common'
type Article = { id:string; title:string; body:string; locale:'ar'|'en'|string; tags?:string[]; updatedAt:string; views?:number; rating?:{up:number,down:number} }
const kb: Article[] = [
  { id:'a_wps', title:'ما هو ملف حماية الأجور WPS؟', body:'ملف تبويب TXT يُرفع إلى مُدد وفق المواصفة...', locale:'ar', updatedAt:new Date().toISOString(), views:0, rating:{up:0,down:0} }
]
@Controller('servicedesk/kb')
export class KBController{
  @Get() list(@Query('q') q?:string, @Query('locale') loc?:string){
    let items = kb
    if(loc) items = items.filter(a=>a.locale===loc)
    if(q){ const s=q.toLowerCase(); items=items.filter(a=> a.title.toLowerCase().includes(s) || a.body.toLowerCase().includes(s)) }
    return items.map(a=> ({...a, body: a.body.slice(0,220) + (a.body.length>220?'...':'' )}))
  }
  @Post('create') create(@Body() a:Article){
    a.id = a.id || ('A' + Date.now()); a.updatedAt = new Date().toISOString(); a.views=0; a.rating={up:0,down:0}
    kb.push(a); return { ok:true, id:a.id }
  }
  @Post('rate') rate(@Body() dto:{id:string, up?:boolean}){
    const a = kb.find(x=>x.id===dto.id); if(!a) return { ok:false }
    if(dto.up) a.rating!.up++ ; else a.rating!.down++
    return { ok:true, rating:a.rating }
  }
}
