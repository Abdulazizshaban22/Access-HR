
import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { LeaveService } from './leave.service';
import { LeavePolicy, LeaveRequest } from './types';

@ApiTags('leave')
@Controller('leave')
export class LeaveController {
  constructor(private svc: LeaveService) {}

  @Post('accrual')
  accrual(@Body() body: {policy: LeavePolicy, months:number}) {
    return { days: this.svc.accrual(body.policy, Number(body.months||0)) };
  }

  @Post('days')
  days(@Body() body: {request: LeaveRequest}) {
    return { days: this.svc.requestDays(body.request) };
  }
}
