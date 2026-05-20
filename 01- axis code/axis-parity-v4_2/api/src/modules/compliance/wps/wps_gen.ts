
// tools/wps/wps_gen.ts — Generates WPS/Mudad TXT (tab-delimited) based on HRSD spec
// Reference: WPS Wages File Technical Specification (HRSD) — TXT/CSV (tab-delimited) with '-' EOF marker.
import fs from 'fs'

type EmployeePay = {
  employeeId: string
  iqama?: string
  iban: string
  name: string
  basic: number
  allowances: number
  deductions: number
  net: number
}

type WPSInput = {
  employerId: string     // Unified number / CR
  payrollMonth: string   // YYYY-MM
  bankCode: string
  records: EmployeePay[]
}

function toTab(fields: (string|number)[]){ return fields.join('\t') }

export function generateWPS(input: WPSInput){
  const lines: string[] = []
  // Minimal header (actual banks may require more header fields; align with your bank)
  lines.push(toTab(['H', input.employerId, input.payrollMonth, input.bankCode, input.records.length]))
  for(const r of input.records){
    const net = Math.round((r.basic + r.allowances - r.deductions) * 100) / 100
    if (Math.abs(net - r.net) > 0.01) throw new Error(`Net mismatch for ${r.employeeId}`)
    lines.push(toTab(['D', r.employeeId, r.name, r.iban, r.basic.toFixed(2), r.allowances.toFixed(2), r.deductions.toFixed(2), r.net.toFixed(2)]))
  }
  // EOF marker as per spec ('-' at begin of line)
  lines.push('-')
  return lines.join('\n')
}

// CLI
if (require.main === module){
  const inFile = process.argv[2] || 'sample.json'
  const outFile = process.argv[3] || 'wps.txt'
  const raw = fs.readFileSync(inFile,'utf-8')
  const data = JSON.parse(raw) as WPSInput
  const txt = generateWPS(data)
  fs.writeFileSync(outFile, txt, 'utf-8')
  console.log('WPS file written to', outFile)
}
