
// web/app/admin/scenarios/page.tsx
'use client'
import { useState } from 'react'
export default function Page(){
  const [res,setRes]=useState<any>(null)
  async function run(){
    const r = await fetch('/api/planning/scenarios/run',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ id:'S1', name:'Base', baseHeadcount:100, hires:12, attritionPct:18, months:12 }) })
    setRes(await r.json())
  }
  return (<main style={{padding:24}}>
    <h1>Headcount Scenario</h1>
    <button onClick={run}>تشغيل سيناريو</button>
    <pre>{res? JSON.stringify(res,null,2): ''}</pre>
  </main>)
}
