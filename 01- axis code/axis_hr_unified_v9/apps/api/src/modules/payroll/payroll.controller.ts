
import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PayrollService } from './payroll.service';
import { PayrollRun } from './types';

@ApiTags('payroll')
@Controller('payroll')
export class PayrollController {
  constructor(private svc: PayrollService) {}

  @Post('compute')
  compute(@Body() body: any) {
    // { run: PayrollRun, employees: [...] }
    return this.svc.compute(body.run as PayrollRun, body.employees || []);
  }
}
