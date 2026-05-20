import { Body, Controller, Post } from '@nestjs/common';
import { PayrollService } from './payroll.service';
import { PayrollRun } from './types';

@Controller('payroll')
export class PayrollController {
  constructor(private svc: PayrollService) {}
  @Post('compute') compute(@Body() body:any) { return this.svc.compute(body.run as PayrollRun, body.employees || []); }
}
