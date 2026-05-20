
// api/src/modules/channels/teams/teams.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
@Controller('channels/teams')
export class TeamsController{
  @Post('webhook') webhook(@Body() evt:any){ return { ok:true, received:true } }
}
