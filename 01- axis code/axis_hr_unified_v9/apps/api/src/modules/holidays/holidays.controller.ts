
import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';
import { PrismaService } from '../prisma.service';
import * as ical from 'node-ical';

@ApiTags('holidays')
@ApiBearerAuth()
@Controller('holidays')
export class HolidaysController {
  constructor(private prisma: PrismaService) {}

  @Post('import-ics')
  @Roles({roles: ['admin','hr','manager']})
  async importICS(@Body() body: { url: string }) {
    const data = await ical.async.fromURL(body.url);
    let created = 0;
    for (const k of Object.keys(data)) {
      const ev: any = (data as any)[k];
      if (ev.type === 'VEVENT') {
        const dt = ev.start instanceof Date ? ev.start : new Date(ev.start);
        const name = ev.summary || 'Holiday';
        await this.prisma.holiday.upsert({
          where: { date: new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate())) },
          update: { name },
          create: { date: new Date(Date.UTC(dt.getFullYear(), dt.getMonth(), dt.getDate())), name }
        });
        created++;
      }
    }
    return { ok: true, created };
  }
}
