import { Injectable } from '@nestjs/common';
import Decimal from 'decimal.js';

interface EmployeeProfile { id:string; baseSalary:number; absencesHours?:number; overtimeHours?:number; components?:{code:string;name:string;type:'ALLOWANCE'|'DEDUCTION'|'BASE';amount:number;}[]; }

@Injectable()
export class PayrollService {
  compute(run: any, employees: EmployeeProfile[]): any[] {
    return employees.map(e => {
      const comps = [{ code:'BASE', name:'Base Salary', type:'BASE', amount:e.baseSalary }, ...(e.components||[])];
      const baseline = new Decimal(160);
      const base = new Decimal(e.baseSalary||0);
      const absencePenalty = new Decimal(e.absencesHours||0).div(baseline).times(base).neg();
      const overtimeBonus  = new Decimal(e.overtimeHours||0).div(baseline).times(base).times(0.5);
      if (!absencePenalty.isZero()) comps.push({code:'ABSENCE',name:'Absences',type:'DEDUCTION',amount:Number(absencePenalty.toFixed(2))});
      if (!overtimeBonus.isZero()) comps.push({code:'OVERTIME',name:'Overtime',type:'ALLOWANCE',amount:Number(overtimeBonus.toFixed(2))});
      const gross = comps.filter(c=>c.type!=='DEDUCTION').reduce((s,c)=> s.plus(new Decimal(c.amount||0)), new Decimal(0));
      const deductions = comps.filter(c=>c.type==='DEDUCTION').reduce((s,c)=> s.plus(new Decimal(Math.abs(c.amount||0))), new Decimal(0));
      const net = gross.minus(deductions);
      return { employeeId: e.id, components: comps, gross: Number(gross.toFixed(2)), net: Number(net.toFixed(2)) };
    });
  }
}
