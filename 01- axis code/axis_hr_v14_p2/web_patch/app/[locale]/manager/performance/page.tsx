
'use client'
import { useState } from 'react';

export default function OKRPage(){
  const [created, setCreated] = useState<any>(null);
  const [updated, setUpdated] = useState<any>(null);
  const employee_id = 'E-1001';

  async function create(){
    const res = await fetch('/api/performance/okrs', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({
      employee_id, cycle:'2025-Q4', owner:'U-55', objective:'رفع جودة خدمة الموظفين داخليًا',
      krs:[
        { title:'NPS داخلي ≥ 55', target:55, current:30, unit:'NPS' },
        { title:'تقليل زمن الرد ≤ 2h', target:2, current:6, unit:'h' }
      ]
    })});
    const j = await res.json(); setCreated(j.objective);
  }

  async function update(){
    if(!created) return;
    const kr = created.krs[0];
    const res = await fetch('/api/performance/okrs', { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({
      objective_id: created.id, kr_id: kr.id, current: 48
    })});
    const j = await res.json(); setUpdated(j.objective);
  }

  return (
    <main className="container py-8">
      <h1 className="text-2xl font-semibold">Performance & Goals (OKRs)</h1>
      <div className="mt-4 flex gap-3">
        <button className="btn" onClick={create}>إنشاء هدف + مفاتيح</button>
        <button className="btn" onClick={update}>تحديث تقدم KR</button>
      </div>
      {created && <pre className="mt-6 text-xs">{JSON.stringify(created, null, 2)}</pre>}
      {updated && <pre className="mt-6 text-xs">{JSON.stringify(updated, null, 2)}</pre>}
    </main>
  )
}
