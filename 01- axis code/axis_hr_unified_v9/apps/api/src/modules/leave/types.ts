
export interface LeavePolicy {
  id: string;
  name: string;
  accrualPerMonth: number; // days
  carryOverLimit?: number;
  requiresManagerApproval?: boolean;
  hijriAware?: boolean;
}

export interface LeaveRequest {
  id: string;
  employeeId: string;
  policyId: string;
  startDate: string; // ISO
  endDate: string; // ISO
  status: 'PENDING'|'APPROVED'|'REJECTED'|'CANCELLED';
}
