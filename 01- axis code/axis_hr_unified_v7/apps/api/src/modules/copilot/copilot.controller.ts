
import { Body, Controller, Post } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { CopilotLLMService } from './copilot.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('copilot')
@ApiBearerAuth()
@Controller('copilot')
export class CopilotController {
  constructor(private prisma: PrismaService, private llm: CopilotLLMService) {}

  @Post('ask')
  @Roles({roles: ['admin','hr','manager','employee']})
  async ask(@Body() body: { query: string }) {
    const q = (body.query||'').toLowerCase();
    if (q.includes('كم') && q.includes('موظ')) {
      const c = await this.prisma.employee.count();
      return { answer: `عدد الموظفين الحالي: ${c}`, data: { headcount: c } };
    }
    if ((q.includes('من') && q.includes('في إجازة')) || q.includes('على إجازة')) {
      return { answer: 'الآن: لا توجد بيانات إجازات مفعلة في هذا الفرع.', data: {} };
    }
    if (q.includes('الحضور') || q.includes('التأخير')) {
      const since = new Date(Date.now()-24*3600*1000);
      const logs = await this.prisma.attendanceLog.findMany({ where: { ts: { gte: since } } });
      const late = logs.filter(l=>l.status==='late').length;
      const ontime = logs.filter(l=>l.status==='on_time').length;
      return { answer: `آخر 24 ساعة — حضور في الوقت: ${ontime}، تأخيرات: ${late}`, data: { ontime, late } };
    }
    const llm = await this.llm.askLLM(q);
    if (llm) return { answer: llm } as any;
    return { answer: 'لم يتم تهيئة مزود LLM بعد—أضِف مفتاحك وسأجيب بذكاء كامل. جرّبت إجابة قواعدية مبدئية فقط.', data: {} };
  }
}
