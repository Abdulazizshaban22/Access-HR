
// api/src/modules/extensions/extensions.controller.ts
import { Controller, Get, Post, Body } from '@nestjs/common'
type Extension = { id:string, name:string, endpoint:string, enabled:boolean }
const exts: Extension[] = []
@Controller('extensions')
export class ExtensionsController{
  @Get() list(){ return exts }
  @Post('register') reg(@Body() e:Extension){ exts.push(e); return { ok:true } }
  @Post('toggle') toggle(@Body() dto:{id:string, enabled:boolean}){ const x = exts.find(e=>e.id===dto.id); if(x){ x.enabled=dto.enabled; return {ok:true} } return {ok:false} }
}
