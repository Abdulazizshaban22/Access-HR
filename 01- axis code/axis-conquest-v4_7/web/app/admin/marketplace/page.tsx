
// web/app/admin/marketplace/page.tsx
'use client'
import { useState } from 'react'
export default function Page(){
  const [res,setRes]=useState<any>(null)
  const [emp,setEmp]=useState('E1')
  async function run(){
    const r = await fetch('/api/talent/marketplace/match',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ employeeId: emp }) })
    setRes(await r.json())
  }
  return (<main style={{padding:24}}>
    <h1>Talent Marketplace</h1>
    <div style={{display:'flex',gap:8}}>
      <select value={emp} onChange={e=>setEmp(e.target.value)}>
        <option value="E1">E1 — Sara</option>
        <option value="E2">E2 — Khalid</option>
      </select>
      <button onClick={run}>مطابقة</button>
    </div>
    <pre>{res? JSON.stringify(res,null,2): ''}</pre>
  </main>)
}
