
// api/src/modules/bot/chat/chat.controller.ts
import { Controller, Post, Body } from '@nestjs/common'
@Controller('bot/chat')
export class ChatBotController{
  @Post('ask') async ask(@Body() dto:{q:string}){
    // In production: connect to RAG/HRKB. Placeholder echoes intent.
    const intent = dto.q.includes('إجازة') ? 'leave' : dto.q.includes('راتب') ? 'payroll' : 'general'
    return { reply: `سأساعدك في موضوع: ${intent}`, intent }
  }
}
