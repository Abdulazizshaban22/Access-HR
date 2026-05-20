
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
  console.log('Seed done');
}
main().finally(async () => await prisma.$disconnect());
