'use client';
import { useState } from 'react';
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'https://api.local';

export default function FinCore() {
  const [payload, setPayload] = useState<any>({ salary:10000, years:6, months:3, days:0, policy:{ first5_half:true, calendar:'gregorian' }, termination:'employer' });
  const [result, setResult] = useState<any>(null);
  async function calc() {
    const res = await fetch(`${API_BASE}/fincore/eosb`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload) });
    setResult(await res.json());
  }
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">FinCore — End of Service (EOSB)</h2>
      <button onClick={calc} className="px-4 py-2 rounded bg-white/10">احسب مكافأة نهاية الخدمة</button>
      {result && <pre className="card p-4 text-sm whitespace-pre-wrap">{JSON.stringify(result, null, 2)}</pre>}
    </div>
  );
}
