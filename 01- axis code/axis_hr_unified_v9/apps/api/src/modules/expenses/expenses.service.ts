
import { Injectable } from '@nestjs/common';
import { ExpenseReport } from './types';

@Injectable()
export class ExpensesService {
  total(report: ExpenseReport) {
    return report.items.reduce((s,i)=>s+Number(i.amount||0), 0);
  }
  exportCSV(reports: ExpenseReport[]) {
    const rows = ['report_id,employee_id,status,category,amount,currency,note,receipt_url'];
    for (const r of reports) {
      for (const it of r.items) {
        rows.push([r.id,r.employeeId,r.status,it.category,it.amount,it.currency,(it.note||'').replace(',',';'),(it.receiptUrl||'')].join(','));
      }
    }
    return rows.join('\n');
  }
}
