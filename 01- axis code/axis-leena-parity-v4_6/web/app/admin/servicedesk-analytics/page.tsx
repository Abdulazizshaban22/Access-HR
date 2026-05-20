
// web/app/admin/servicedesk-analytics/page.tsx
'use client'
import { useEffect, useState } from 'react'
export default function Page(){
  const [kpi,setKpi]=useState<any>({})
  useEffect(()=>{ (async()=>{ const r=await fetch('/api/servicedesk/analytics'); setKpi(await r.json()) })() },[])
  return (<main style={{padding:24}}>
    <h1>تحليلات خدمة الموارد البشرية</h1>
    <pre>{JSON.stringify(kpi, null, 2)}</pre>
  </main>)
}
