
// web/app/admin/analytics/page.tsx
'use client'
import { useEffect, useState } from 'react'
export default function Page(){
  const [kpis,setKpis]=useState<any[]>([])
  const [preds,setPreds]=useState<any>(null)
  useEffect(()=>{ (async()=>{
    const k=await fetch('/api/analytics/people/kpis'); setKpis(await k.json())
    const p=await fetch('/api/analytics/people/attrition/predict',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({}) }); setPreds(await p.json())
  })() },[])
  return (<main style={{padding:24}}>
    <h1>People Analytics Hub</h1>
    <h3>KPIs</h3>
    <pre>{JSON.stringify(kpis,null,2)}</pre>
    <h3>Attrition Risk (Stub)</h3>
    <pre>{JSON.stringify(preds,null,2)}</pre>
  </main>)
}
