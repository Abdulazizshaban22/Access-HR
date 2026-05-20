import { Injectable } from '@nestjs/common';

export interface EosbPayload {
  salary:number; years:number; months:number; days:number;
  policy?:{ first5_half?:boolean; basis?:'basic'|'gross'; includeFixedAllowances?:boolean };
  termination?:'resignation'|'employer'|'force_majeure';
}

@Injectable()
export class FinCoreService {
  eosb(p: EosbPayload){
    const y = Number(p.years||0), m = Number(p.months||0), d = Number(p.days||0);
    const years = y + m/12 + d/365;
    const first5 = Math.min(5, years);
    const rest = Math.max(0, years - 5);
    const base = Number(p.salary||0);
    const factorFirst5 = (p.policy?.first5_half===false) ? 1.0 : 0.5; // default half-month for first 5
    const amount = (first5 * factorFirst5 * base) + (rest * 1.0 * base);
    return { basis: 'last wage', years, first5, rest, factorFirst5, amount: Number(amount.toFixed(2)) };
  }

  bonus(pr:{ base:number, rate:number }){
    const val = Number(pr.base||0) * Number(pr.rate||0);
    return { amount: Number(val.toFixed(2)) };
  }
}
