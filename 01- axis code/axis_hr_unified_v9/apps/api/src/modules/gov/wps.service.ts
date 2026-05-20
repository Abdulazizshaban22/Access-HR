
import { Injectable } from '@nestjs/common';

/**
 * HRSD WPS: export a CSV-like file with essential fields.
 * Actual sealed file & structure depends on HRSD/Mudad; this generator produces a mappable CSV.
 * Columns: employee_id, iqama_id, iban, pay_period, net_amount
 */
@Injectable()
export class WpsService {
  generate(rows: {employee_id:string; iqama_id:string; iban:string; period:string; net:number}[]) {
    const header = 'employee_id,iqama_id,iban,period,net';
    const body = rows.map(r=>[r.employee_id,r.iqama_id,r.iban,r.period,Number(r.net||0).toFixed(2)].join(','));
    return [header, ...body].join('\n');
  }
}
