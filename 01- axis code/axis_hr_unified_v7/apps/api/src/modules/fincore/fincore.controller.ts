
import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

type Reason = 'termination'|'resignation';

function eosbKSA(basicWage:number, years:number, months:number, days:number, reason:Reason) {
  const totalYears = years + months/12 + days/365;
  const first = Math.min(totalYears, 5) * 0.5;
  const remaining = Math.max(0, totalYears - 5) * 1.0;
  let monthsEquivalent = first + remaining;

  if (reason === 'resignation') {
    if (totalYears < 2) monthsEquivalent = 0;
    else if (totalYears < 5) monthsEquivalent *= (1/3);
    else if (totalYears < 10) monthsEquivalent *= (2/3);
    else monthsEquivalent *= 1;
  }
  const amount = basicWage * monthsEquivalent;
  return { monthsEquivalent, amount, totalYears };
}

@ApiTags('fincore')
@ApiBearerAuth()
@Controller('fincore')
export class FinCoreController {

  @Post('eosb/calc')
  @Roles({roles: ['admin','hr','manager']})
  calcEOSB(@Body() body: { basicWage: number, years: number, months?: number, days?: number, reason: Reason }) {
    const { basicWage, years, months=0, days=0, reason } = body;
    return eosbKSA(basicWage, years, months, days, reason);
  }

  @Post('bonus/compute')
  @Roles({roles: ['admin','hr','manager']})
  bonus(@Body() body: { type: 'flat'|'percentage', base: number, value: number }) {
    if (body.type==='flat') return { amount: body.value };
    return { amount: body.base * body.value/100.0 };
  }
}
