
// web/app/admin/eos/page.tsx
'use client'
import { useState } from 'react'
export default function Page(){
  const [basic, setBasic] = useState(10000)
  const [years, setYears] = useState(5)
  const [res, setRes] = useState<any>(null)
  async function calc(){
    const r = await fetch('/api/hr/eos/calculate', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ basic, years, reason:'termination', contract:'unlimited' }) })
    setRes(await r.json())
  }
  return (<main style={{ padding:24 }}>
    <h1>حاسبة نهاية الخدمة</h1>
    <div style={{ display:'grid', gap:8, maxWidth:480 }}>
      <label>الأجر الأساسي <input type="number" value={basic} onChange={e=>setBasic(parseInt(e.target.value||'0'))}/></label>
      <label>سنوات الخدمة <input type="number" value={years} onChange={e=>setYears(parseInt(e.target.value||'0'))}/></label>
      <button onClick={calc}>احسب</button>
      <pre>{res? JSON.stringify(res,null,2): ''}</pre>
    </div>
  </main>)
}
