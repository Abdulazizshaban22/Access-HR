
'use client'
import { useState } from 'react';

export default function WPS() {
  const [txt, setTxt] = useState('');
  const run = async () => {
    const payload = {
      destId: 'SNB', estbId: '1234567890', bankAccount: 'SA0000000000000000000000',
      valueDate: '20250125', fileRef: 'JAN2025', molEstbId: '01-1234567',
      employees: [
        { name: 'Employee A', ibanOrPrn: 'SA1234567890123456789012', basic: 8000, housing: 2000, otherEarnings: 500, deductions: 250, molId: '1234567890', description: 'Salary Jan' }
      ]
    };
    const r = await fetch(process.env.NEXT_PUBLIC_API_URL + '/wps/generate', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    const j = await r.json(); setTxt(j.content);
  };
  return <main style={{padding:24}}>
    <h1>WPS Generator</h1>
    <button onClick={run}>Generate Sample</button>
    {txt && <pre style={{marginTop:12, background:'#f7f7f7', padding:12}}>{txt}</pre>}
  </main>;
}
