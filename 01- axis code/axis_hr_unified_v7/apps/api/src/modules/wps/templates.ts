
export type BankTemplate = 'generic_wps_tab' | 'snb_tab' | 'alrajhi_csv';

type WpsEmployee = {
  name: string;
  ibanOrPrn: string;
  bankCode?: string;
  basic: number;
  housing: number;
  otherEarnings: number;
  deductions: number;
  molId?: string;
  description?: string;
};

type WpsHeader = {
  destId: string;
  estbId: string;
  bankAccount: string;
  valueDate: string; // YYYYMMDD
  fileRef: string;
  molEstbId: string;
  currency?: string;
  debitDate?: string;
};

function netOf(e: WpsEmployee) {
  return (e.basic||0)+(e.housing||0)+(e.otherEarnings||0)-(e.deductions||0);
}

export function renderWpsFile(header: WpsHeader, employees: WpsEmployee[], template: BankTemplate) {
  if (template === 'alrajhi_csv') {
    // Al Rajhi often accepts CSV in business portal; keep WPS fields but comma-separated, header simplified.
    const rows: string[] = [];
    rows.push(['DEST-ID','ESTB-ID','BANK-ACC','CCY','VAL','AMT','FILE-REF','MOL-ESTBID'].join(','));
    const total = employees.reduce((a,b)=>a+netOf(b),0);
    rows.push([header.destId, header.estbId, header.bankAccount, header.currency||'SAR', header.valueDate, total.toFixed(2), header.fileRef, header.molEstbId].join(','));
    rows.push('DETAILS');
    rows.push(['AMT','ACC','NAME','BANK','DET','BAS','HAL','OEA','DED','MOL-ID'].join(','));
    employees.forEach(e => {
      rows.push([netOf(e).toFixed(2), e.ibanOrPrn, e.name, e.bankCode||'', e.description||'Salary', (e.basic||0).toFixed(2),(e.housing||0).toFixed(2),(e.otherEarnings||0).toFixed(2),(e.deductions||0).toFixed(2), e.molId||''].join(','));
    });
    return { fileName: `WPS_${header.fileRef}_alrajhi.csv`, mime: 'text/csv', content: rows.join('\n')+'\n' };
  }

  // Generic Tab (HRSD spec) and SNB Tab similar — allow a label in first line for SNB if needed later.
  const tab = '\t';
  const rows: string[] = [];
  const total = employees.reduce((a,b)=>a+netOf(b),0);
  // Header
  rows.push(`[DEST-ID]${tab}${header.destId}`);
  rows.push(`[ESTB-ID]${tab}${header.estbId}`);
  rows.push(`[BANK-ACC]${tab}${header.bankAccount}`);
  rows.push(`[32A-CCY]${tab}${header.currency||'SAR'}`);
  rows.push(`[32A-VAL]${tab}${header.valueDate}`);
  rows.push(`[32A-AMT]${tab}${total.toFixed(2)}`);
  rows.push(`[D-DATE]${tab}${header.debitDate??''}`);
  rows.push(`[FILE-REF]${tab}${header.fileRef}`);
  rows.push(`[FILE-REJCDE]${tab}`);
  rows.push(`[MOL-ESTBID]${tab}${header.molEstbId}`);
  // Details
  for (const e of employees) {
    rows.push(`[32B-AMT]${tab}${netOf(e).toFixed(2)}`);
    rows.push(`[59-ACC]${tab}${e.ibanOrPrn}`);
    rows.push(`[59-NAME]${tab}${e.name}`);
    rows.push(`[57-BANK]${tab}${e.bankCode||''}`);
    rows.push(`[70-DET]${tab}${e.description||'Salary'}`);
    rows.push(`[RET-CODE]${tab}`);
    rows.push(`[MOL-BAS]${tab}${(e.basic||0).toFixed(2)}`);
    rows.push(`[MOL-HAL]${tab}${(e.housing||0).toFixed(2)}`);
    rows.push(`[MOL-OEA]${tab}${(e.otherEarnings||0).toFixed(2)}`);
    rows.push(`[MOL-DED]${tab}${(e.deductions||0).toFixed(2)}`);
    rows.push(`[MOL-ID]${tab}${e.molId||''}`);
    rows.push(`[TRN-REF]${tab}`);
    rows.push(`[TRN-STATUS]${tab}`);
    rows.push(`[TRN-DATE]${tab}`);
  }
  rows.push('-');
  const name = template === 'snb_tab' ? `WPS_${header.fileRef}_snb.txt` : `WPS_${header.fileRef}.txt`;
  return { fileName: name, mime: 'text/plain', content: rows.join('\n')+'\n' };
}
