
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  const exists = await prisma.employee.count();
  if (!exists) {
    await prisma.employee.createMany({
      data: [
        { name: 'Ahmad Al-Saud', iban: 'SA4420000001234567891234', salaryGross: 15000 },
        { name: 'Maha Al-Zahrani', iban: 'SA4420000009876543210000', salaryGross: 12000 },
        { name: 'Reem Al-Harbi', iban: 'SA4420000005678901234567', salaryGross: 18000 }
      ]
    });
  }
  
  // Attendance policy + linking
  const polCount = await prisma.attendancePolicy.count();
  if (!polCount) {
    const policy = await prisma.attendancePolicy.create({
      data: { name: 'HQ - Riyadh', centerLat: 24.7136, centerLng: 46.6753, radiusMeters: 200, graceMinutes: 10, workdayStart: '09:00' }
    });
    const employees = await prisma.employee.findMany({ select: { id: true }});
    for (const e of employees) {
      await prisma.employeePolicy.create({ data: { employeeId: e.id, policyId: policy.id }});
    }
  }

  // Marketplace seed
  const vCount = await prisma.vendor.count();
  if (!vCount) {
    const v = await prisma.vendor.create({ data: { name: 'Axis Training Co.', email: 'sales@axis-training.sa' }});
    await prisma.serviceOffering.createMany({
      data: [
        { vendorId: v.id, title: 'Leadership 101', category: 'training', priceSar: 2500, description: '2-day workshop' },
        { vendorId: v.id, title: 'HR Policy Audit', category: 'consulting', priceSar: 5500, description: 'PDPL + Labor law review' }
      ]
    });
  }

  
  // Default shift SUN-THU 09:00-17:00
  const shiftCount = await prisma.shift.count();
  if (!shiftCount) {
    const sh = await prisma.shift.create({ data: { name: 'Default Weekday Shift', startTime: '09:00', endTime: '17:00', daysOfWeek: ['SUN','MON','TUE','WED','THU'], timezone: 'Asia/Riyadh' }});
    const emps = await prisma.employee.findMany({ select: { id: true } });
    for (const e of emps) {
      await prisma.shiftAssignment.create({ data: { employeeId: e.id, shiftId: sh.id }});
    }
  }
  // Sample holiday
  const today = new Date();
  const hCount = await prisma.holiday.count({ where: { date: { gte: new Date(today.getFullYear(), 0, 1) }}});
  if (!hCount) {
    await prisma.holiday.create({ data: { date: new Date(today.getFullYear(), 0, 1), name: 'New Year (sample)' }});
  }

  console.log('Seed done');
}
main().finally(async () => await prisma.$disconnect());
