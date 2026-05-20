import { Injectable } from '@nestjs/common';
import { LeavePolicy, LeaveRequest } from './types';

function daysBetweenISO(a:string,b:string){ return Math.max(1, Math.ceil((Date.parse(b)-Date.parse(a))/(1000*60*60*24))+1); }

@Injectable()
export class LeaveService {
  accrual(policy: LeavePolicy, months: number) { return (policy.accrualPerMonth||0) * months; }
  requestDays(req: LeaveRequest) { return daysBetweenISO(req.startDate, req.endDate); }
}
