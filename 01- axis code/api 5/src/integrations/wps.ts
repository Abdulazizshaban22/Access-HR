// WPS (Mudad) file & API client (stub)
// Reference: HRSD WPS File Spec (Header + Repeating group)
export interface WpsRecord { iban: string; amount: number; idNumber: string; name: string; }
export function buildWpsFile(cycleMonth: string, records: WpsRecord[]): string {
  const lines = [];
  lines.push(`H|${cycleMonth}|SAR|${records.length}`);
  for (const r of records) lines.push(`D|${r.iban}|${r.amount.toFixed(2)}|${r.idNumber}|${r.name}`);
  return lines.join('\n');
}
