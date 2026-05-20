
// api/src/modules/channels/slack/slack.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
@Controller('channels/slack')
export class SlackController{
  @Post('webhook') webhook(@Body() evt:any){
    // verify signature then map to /ai/deflection then to tickets if needed
    return { ok:true, received:true }
  }
}
