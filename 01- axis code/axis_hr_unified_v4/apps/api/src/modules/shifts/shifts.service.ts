
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

function parseHM(hm: string) {
  const [h,m] = hm.split(':').map(Number);
  return {h, m};
}
function startOfDay(d: Date) { const x = new Date(d); x.setHours(0,0,0,0); return x; }
function endOfDay(d: Date) { const x = new Date(d); x.setHours(23,59,59,999); return x; }
const DOW = ['SUN','MON','TUE','WED','THU','FRI','SAT'];

@Injectable()
export class ShiftsService {
  constructor(private prisma: PrismaService) {}

  createShift(input: { name: string, startTime: string, endTime: string, daysOfWeek: string[], timezone?: string }) {
    return this.prisma.shift.create({ data: input });
  }

  assignShift(input: { employeeId: string, shiftId: string, validFrom?: Date, validTo?: Date|null }) {
    return this.prisma.shiftAssignment.create({ data: { ...input, validTo: input.validTo ?? null } });
  }

  async officialAbsences(from: Date, to: Date) {
    const employees = await this.prisma.employee.findMany({ select: { id: true, firstName: true, lastName: true }});
    const assignments = await this.prisma.shiftAssignment.findMany({ include: { shift: true }});
    const holidays = await this.prisma.holiday.findMany({ where: { date: { gte: startOfDay(from), lte: endOfDay(to) }}});

    const holidaySet = new Set(holidays.map(h => startOfDay(new Date(h.date)).toISOString()));
    const result: any[] = [];

    for (const e of employees) {
      // find active assignments for period
      const myAssigns = assignments.filter(a => a.employeeId === e.id && (a.validFrom <= to) && (!a.validTo || a.validTo >= from));
      let scheduled = 0, attended = 0, absent = 0;
      const daily: any[] = [];

      for (let d = startOfDay(new Date(from)); d <= to; d = new Date(d.getTime()+86400000)) {
        const iso = startOfDay(d).toISOString();
        if (holidaySet.has(iso)) continue; // skip holidays from schedule

        const dow = DOW[d.getDay()];
        const shift = myAssigns.find(a => a.shift.active && a.shift.daysOfWeek.includes(dow));
        if (!shift) continue;

        scheduled += 1;

        // Load logs for the day
        const logs = await this.prisma.attendanceLog.findMany({
          where: { employeeId: e.id, ts: { gte: startOfDay(d), lte: endOfDay(d) } }
        });
        const hasAttendance = logs.some(l => l.status === 'on_time' || l.status === 'late');
        if (hasAttendance) {
          attended += 1;
          daily.push({ date: d, status: 'present' });
        } else {
          absent += 1;
          daily.push({ date: d, status: 'absent' });
        }
      }
      const absenceRate = scheduled ? (absent / scheduled * 100) : 0;
      result.push({
        employeeId: e.id,
        name: `${e.firstName ?? ''} ${e.lastName ?? ''}`.trim(),
        scheduledShifts: scheduled,
        attended,
        absences: absent,
        absenceRate: Number(absenceRate.toFixed(2)),
        daily
      });
    }

    // totals
    const totals = result.reduce((acc, r) => {
      acc.scheduled += r.scheduledShifts; acc.attended += r.attended; acc.absences += r.absences; return acc;
    }, { scheduled:0, attended:0, absences:0 });
    const orgAbsenceRate = totals.scheduled ? (totals.absences/totals.scheduled*100) : 0;

    return { period: { from, to }, totals: { ...totals, absenceRate: Number(orgAbsenceRate.toFixed(2)) }, employees: result };
  }
}
