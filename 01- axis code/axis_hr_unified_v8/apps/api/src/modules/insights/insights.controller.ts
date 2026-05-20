
import { Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

function startOfDay(d:Date){ const x = new Date(d); x.setHours(0,0,0,0); return x; }

@ApiTags('insights')
@ApiBearerAuth()
@Controller('insights')
export class InsightsController {
  constructor(private prisma: PrismaService) {}

  @Get('kpis')
  @Roles({roles: ['admin','hr','manager']})
  async kpis(@Query('from') from?: string, @Query('to') to?: string) {
    const toD = to ? new Date(to) : new Date();
    const fromD = from ? new Date(from) : new Date(toD.getTime()-29*86400000);

    const headcount = await this.prisma.employee.count();

    const logs = await this.prisma.attendanceLog.findMany({
      where: { ts: { gte: fromD, lte: toD } }
    });

    const totalDays = Math.max(1, Math.ceil((startOfDay(toD).getTime()-startOfDay(fromD).getTime())/86400000));
    const workdays = headcount * totalDays;

    const onTime = logs.filter(l => l.status==='on_time').length;
    const late = logs.filter(l => l.status==='late').length;
    const outFence = logs.filter(l => l.status==='out_of_geofence').length;

    const avgLateness = logs.filter(l=> (l.minutesLate||0)>0).reduce((a,b)=>a+(b.minutesLate||0),0) / Math.max(1, late);
    const attendanceRate = (onTime + late) / Math.max(1, workdays) * 100.0;
    const absenceRate = Math.max(0, 100 - attendanceRate);

    return {
      period: { from: fromD, to: toD },
      headcount,
      attendanceRate: Number(attendanceRate.toFixed(2)),
      avgLatenessMinutes: Number((avgLateness||0).toFixed(2)),
      outOfFenceEvents: outFence,
      absenceRateProxy: Number(absenceRate.toFixed(2))
    };
  }
}
