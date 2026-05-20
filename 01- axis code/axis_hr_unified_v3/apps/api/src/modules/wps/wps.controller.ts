
import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Roles } from 'nest-keycloak-connect';

type WpsEmployee = {
  name: string; // [59-NAME]
  ibanOrPrn: string; // [59-ACC]
  bankCode?: string; // [57-BANK] SARIE ID if account at another KSA bank
  basic: number; // [MOL-BAS]
  housing: number; // [MOL-HAL]
  otherEarnings: number; // [MOL-OEA]
  deductions: number; // [MOL-DED]
  molId?: string; // [MOL-ID]
  description?: string; // [70-DET]
};

@ApiTags('wps')
@ApiBearerAuth()
@Controller('wps')
export class WpsController {
  @Post('generate')
  @Roles({roles: ['admin','hr','manager']})
  generate(@Body() body: {
    destId: string;      // [DEST-ID] 4-letter Bank ID (SARIE)
    estbId: string;      // [ESTB-ID]
    bankAccount: string; // [BANK-ACC] (debit account)
    valueDate: string;   // [32A-VAL] YYYYMMDD
    fileRef: string;     // [FILE-REF]
    molEstbId: string;   // [MOL-ESTBID]
    currency?: string;   // default SAR
    debitDate?: string;  // [D-DATE] optional
    employees: WpsEmployee[];
  }) {
    const currency = body.currency || 'SAR';
    const rows: string[] = [];
    const tab = '\t';

    const amounts = body.employees.map(e => {
      const net = (e.basic||0) + (e.housing||0) + (e.otherEarnings||0) - (e.deductions||0);
      return Math.round(net*100)/100;
    });
    const total = amounts.reduce((a,b)=>a+b, 0);

    // Header row (order from spec Table 2)
    const header = [
      `[DEST-ID]${tab}${body.destId}`,
      `[ESTB-ID]${tab}${body.estbId}`,
      `[BANK-ACC]${tab}${body.bankAccount}`,
      `[32A-CCY]${tab}${currency}`,
      `[32A-VAL]${tab}${body.valueDate}`,
      `[32A-AMT]${tab}${total.toFixed(2)}`,
      `[D-DATE]${tab}${body.debitDate ?? ''}`,
      `[FILE-REF]${tab}${body.fileRef}`,
      `[FILE-REJCDE]${tab}`,
      `[MOL-ESTBID]${tab}${body.molEstbId}`
    ].join('\n');
    rows.push(header);

    // Content rows per employee (order from spec Figure 4)
    body.employees.forEach((e, idx) => {
      const net = (e.basic||0) + (e.housing||0) + (e.otherEarnings||0) - (e.deductions||0);
      const parts = [
        `[32B-AMT]${tab}${net.toFixed(2)}`,
        `[59-ACC]${tab}${e.ibanOrPrn}`,
        `[59-NAME]${tab}${e.name}`,
        `[57-BANK]${tab}${e.bankCode ?? ''}`,
        `[70-DET]${tab}${e.description ?? 'Salary'}`,
        `[RET-CODE]${tab}`,
        `[MOL-BAS]${tab}${(e.basic||0).toFixed(2)}`,
        `[MOL-HAL]${tab}${(e.housing||0).toFixed(2)}`,
        `[MOL-OEA]${tab}${(e.otherEarnings||0).toFixed(2)}`,
        `[MOL-DED]${tab}${(e.deductions||0).toFixed(2)}`,
        `[MOL-ID]${tab}${e.molId ?? ''}`,
        `[TRN-REF]${tab}`,
        `[TRN-STATUS]${tab}`,
        `[TRN-DATE]${tab}`
      ].join('\n');
      rows.push(parts);
    });

    // end-of-file marker is '-' at beginning of line
    rows.push('-');

    const content = rows.join('\n') + '\n';
    return {
      fileName: `WPS_${body.fileRef}.txt`,
      mime: 'text/plain',
      content
    };
  }
}
