
import { Injectable } from '@nestjs/common';
import { PayrollRun, PayrollLine, SalaryComponent, SalaryComponentType } from './types';

interface EmployeeProfile {
  id: string;
  iban?: string;
  baseSalary: number;
  components?: SalaryComponent[];
  absencesHours?: number;
  overtimeHours?: number;
}

@Injectable()
export class PayrollService {
  compute(run: PayrollRun, employees: EmployeeProfile[]): PayrollLine[] {
    return employees.map(e => {
      const comps: SalaryComponent[] = [
        { code:'BASE', name:'Base Salary', type:'BASE', amount:e.baseSalary },
        ...(e.components || []),
      ];
      // simple proration by absencesHours vs 160 hours baseline
      const baseline = 160;
      const absencePenalty = e.absencesHours ? -(e.baseSalary*(e.absencesHours/baseline)) : 0;
      const overtimeBonus = e.overtimeHours ? (e.baseSalary*0.5*(e.overtimeHours/baseline)) : 0;
      if (absencePenalty) comps.push({code:'ABSENCE',name:'Absences',type:'DEDUCTION',amount:absencePenalty});
      if (overtimeBonus) comps.push({code:'OVERTIME',name:'Overtime',type:'ALLOWANCE',amount:overtimeBonus});
      const gross = comps.filter(c=>c.type!=='DEDUCTION').reduce((s,c)=>s+c.amount,0);
      const deductions = comps.filter(c=>c.type==='DEDUCTION').reduce((s,c)=>s+Math.abs(c.amount),0);
      const net = gross - deductions;
      return {
        employeeId: e.id,
        components: comps.map(c=>({code:c.code,name:c.name,type:c.type,amount:Number(c.amount.toFixed(2))})),
        gross: Number(gross.toFixed(2)),
        net: Number(net.toFixed(2))
      };
    });
  }
}
