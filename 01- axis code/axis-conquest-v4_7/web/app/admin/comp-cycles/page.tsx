
// web/app/admin/comp-cycles/page.tsx
'use client'
import { useState } from 'react'
export default function Page(){
  const [res,setRes]=useState<any>(null)
  async function rec(){
    const r = await fetch('/api/comp/cycles/recommend',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({
      employees:[
        { id:'E1', current:8000, band:'below', perf:'P5' },
        { id:'E2', current:12000, band:'at', perf:'P3' }
      ],
      budget:{ id:'B1', name:'FY26 Merit', pool: 1200, currency:'SAR' }
    }) })
    setRes(await r.json())
  }
  return (<main style={{padding:24}}>
    <h1>Compensation Cycles</h1>
    <button onClick={rec}>احسب التوصيات</button>
    <pre>{res? JSON.stringify(res,null,2): ''}</pre>
  </main>)
}
