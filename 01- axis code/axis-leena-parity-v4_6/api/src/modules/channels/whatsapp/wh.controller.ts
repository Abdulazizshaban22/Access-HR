
// api/src/modules/channels/whatsapp/wh.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
@Controller('channels/whatsapp')
export class WhatsAppController{
  @Post('webhook') webhook(@Body() evt:any){ return { ok:true, received:true } }
}
