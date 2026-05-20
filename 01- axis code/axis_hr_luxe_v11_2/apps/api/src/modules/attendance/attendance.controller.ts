import { Controller, Post, Body } from '@nestjs/common';

@Controller('attendance')
export class AttendanceController {
  @Post('event')
  event(@Body() body:any){
    const { employeeId, eventType, region, occurredAt, scheduleStart, graceMinutes=10, maxRadius=150 } = body||{};
    const now = occurredAt ? new Date(occurredAt) : new Date();
    let withinGrace = false;
    if (scheduleStart){
      const start = new Date(scheduleStart);
      const diffMins = (now.getTime()-start.getTime())/60000;
      withinGrace = diffMins >= 0 && diffMins <= Number(graceMinutes||10);
    }
    const radiusOk = region?.radius && Number(region.radius) <= Number(maxRadius||150);
    return { ok:true, employeeId, eventType, withinGrace, radiusOk, receivedAt: now.toISOString() };
  }
}
