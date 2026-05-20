
export type SalaryComponentType = 'ALLOWANCE' | 'DEDUCTION' | 'BASE';
export interface SalaryComponent {
  code: string;
  name: string;
  type: SalaryComponentType;
  amount: number; // fixed or default
  taxable?: boolean;
}

export interface PayrollCalendar {
  id: string;
  name: string;
  period: 'MONTHLY'|'WEEKLY'|'BIWEEKLY';
  cutoffDay?: number; // for monthly
  currency: string;
}

export interface PayrollRun {
  id: string;
  calendarId: string;
  periodStart: string; // ISO
  periodEnd: string;   // ISO
  status: 'DRAFT'|'CALCULATED'|'APPROVED'|'PAID';
}

export interface PayrollLine {
  employeeId: string;
  components: { code:string; name:string; type:SalaryComponentType; amount:number }[];
  gross: number;
  net: number;
}
