
import { Controller, Get, Header, Res } from '@nestjs/common';
import { Response } from 'express';
import { PrismaService } from '../prisma.service';
import Papa from 'papaparse';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

@ApiTags('payroll')
@ApiBearerAuth()
@Controller('payroll')
export class WpsController {
  constructor(private prisma: PrismaService) {}

  @Get('wps/generate')
  @Header('Content-Type','text/csv; charset=utf-8')
  @Header('Content-Disposition','attachment; filename=wps_export.csv')
  @Roles({roles: ['admin','hr']})
  async generate(@Res() res: Response) {
    const employees = await this.prisma.employee.findMany({
      select: { id: true, name: true, iban: true, salaryGross: true }
    });
    const rows = employees.map((e, idx) => ({
      seq: idx+1,
      employee_id: e.id,
      employee_name: e.name,
      iban: e.iban ?? '',
      amount: e.salaryGross ?? 0
    }));
    const csv = Papa.unparse(rows, { header: true });
    res.send(csv);
  }
}
