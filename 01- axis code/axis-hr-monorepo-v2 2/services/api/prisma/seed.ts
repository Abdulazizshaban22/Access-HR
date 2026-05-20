import { PrismaClient } from '@prisma/client'
const prisma = new PrismaClient()
async function main() {
  const emp = await prisma.employee.create({
    data: {
      personNo: 'E-1001',
      firstName: 'سلمان',
      lastName: 'العتيبي',
      email: 'salman@example.com',
      hireDate: new Date(),
      status: 'active',
      grade: 'G6'
    }
  })
  await prisma.leavePolicy.create({
    data: { name: 'Annual', accrual: 'yearly', carryOver: 5 }
  })
  console.log('Seeded employee:', emp.email)
}
main().finally(() => prisma.$disconnect())
