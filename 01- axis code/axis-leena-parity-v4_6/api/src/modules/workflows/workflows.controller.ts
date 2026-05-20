
// api/src/modules/workflows/workflows.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
type Rule = { id:string; when:{event:string, ifTag?:string}; then:{action:'reply'|'create_ticket'|'assign'|'close', params?:any} }
const rules: Rule[] = [
  { id:'r_auto_kb', when:{event:'message'}, then:{action:'reply', params:{from:'bot', template:'knowledge_suggest'}} }
]
@Controller('workflows')
export class WorkflowsController{
  @Post('rules') list(){ return rules }
  @Post('trigger') trigger(@Body() evt:{event:string, text?:string, channel?:string}){ return { ok:true, routed:true } }
}
