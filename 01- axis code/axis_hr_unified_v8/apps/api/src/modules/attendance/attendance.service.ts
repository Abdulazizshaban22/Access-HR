
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

function haversine(lat1:number, lon1:number, lat2:number, lon2:number) {
  const toRad = (d:number)=> d*Math.PI/180;
  const R = 6371000;
  const dLat = toRad(lat2-lat1);
  const dLon = toRad(lon2-lon1);
  const a = Math.sin(dLat/2)**2 + Math.cos(toRad(lat1))*Math.cos(toRad(lat2))*Math.sin(dLon/2)**2;
  return 2*R*Math.asin(Math.sqrt(a));
}

@Injectable()
export class AttendanceService {
  constructor(private prisma: PrismaService) {}

  async evaluateClockIn(employeeId: string, ts: Date, lat?: number, lng?: number) {
    const link = await this.prisma.employeePolicy.findFirst({
      where: { employeeId },
      include: { policy: true }
    });
    const policy = link?.policy;
    const now = ts;

    let withinFence = true;
    if (policy && lat != null && lng != null) {
      const d = haversine(policy.centerLat, policy.centerLng, lat, lng);
      withinFence = d <= (policy.radiusMeters || 100);
      if (!withinFence) {
        return { status: 'out_of_geofence', minutesLate: 0, withinFence, distanceMeters: Math.round(d) };
      }
    }

    const [hh, mm] = (policy?.workdayStart || '09:00').split(':').map(Number);
    const start = new Date(now);
    start.setHours(hh, mm, 0, 0);
    const grace = (policy?.graceMinutes ?? 10);
    const latestOnTime = new Date(start.getTime() + grace*60000);

    const minutesLate = now > latestOnTime ? Math.ceil((now.getTime()-latestOnTime.getTime())/60000) : 0;
    const status = minutesLate>0 ? 'late' : 'on_time';

    await this.prisma.attendanceLog.create({
      data: {
        employeeId, ts: now, lat, lng, source: lat!=null?'gps':'manual',
        status, minutesLate
      }
    });

    return { status, minutesLate, withinFence };
  }

  async policies() {
    return this.prisma.attendancePolicy.findMany({ where: { active: true }});
  }
}
