
import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('hr')
@ApiBearerAuth()
@Controller('hr')
export class HrController {
  constructor(private prisma: PrismaService) {}

  @Get('employees')
  @Roles({roles: ['admin','hr','manager']})
  async employees() {
    return this.prisma.employee.findMany({ select: { id: true, name: true, iban: true, salaryGross: true }});
  }
}
