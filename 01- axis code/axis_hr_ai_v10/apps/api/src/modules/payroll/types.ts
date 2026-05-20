export type SalaryComponentType = 'ALLOWANCE' | 'DEDUCTION' | 'BASE';
export interface SalaryComponent { code:string; name:string; type:SalaryComponentType; amount:number; taxable?:boolean; }
export interface PayrollRun { id:string; periodStart:string; periodEnd:string; status:'DRAFT'|'CALCULATED'|'APPROVED'|'PAID'; }
export interface PayrollLine { employeeId:string; components:{code:string;name:string;type:SalaryComponentType;amount:number}[]; gross:number; net:number; }
