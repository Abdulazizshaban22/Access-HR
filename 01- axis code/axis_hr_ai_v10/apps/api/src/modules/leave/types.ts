export interface LeavePolicy { id:string; name:string; accrualPerMonth:number; carryOverLimit?:number; hijriAware?:boolean; }
export interface LeaveRequest { id:string; employeeId:string; policyId:string; startDate:string; endDate:string; status:'PENDING'|'APPROVED'|'REJECTED'|'CANCELLED'; }
