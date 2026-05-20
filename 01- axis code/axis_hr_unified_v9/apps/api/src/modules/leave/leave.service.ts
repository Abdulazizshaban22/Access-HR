
import { Injectable } from '@nestjs/common';
import { LeavePolicy, LeaveRequest } from './types';
import { differenceInCalendarDays } from 'date-fns';

@Injectable()
export class LeaveService {
  accrual(policy: LeavePolicy, months: number) {
    return (policy.accrualPerMonth || 0) * months;
  }
  requestDays(req: LeaveRequest) {
    const s = new Date(req.startDate);
    const e = new Date(req.endDate);
    return Math.max(1, differenceInCalendarDays(e, s)+1);
  }
}
