
// web/app/admin/letters/page.tsx
'use client'
import { useState } from 'react'
export default function Page(){
  const [name,setName]=useState('سارة')
  const [pos,setPos]=useState('أخصائي موارد بشرية')
  const [sal,setSal]=useState(8000)
  const [txt,setTxt]=useState('')
  async function gen(){
    const r = await fetch('/api/hr/letters/generate',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ type:'salary', employee:{ name, position:pos, startDate:'2022-01-01', salary:sal } }) })
    const j = await r.json(); setTxt(j.text)
  }
  return (<main style={{ padding:24 }}>
    <h1>أتمتة خطابات العمل</h1>
    <div style={{ display:'grid', gap:8, maxWidth:520 }}>
      <label>الاسم <input value={name} onChange={e=>setName(e.target.value)} /></label>
      <label>المسمى <input value={pos} onChange={e=>setPos(e.target.value)} /></label>
      <label>الراتب <input type="number" value={sal} onChange={e=>setSal(parseInt(e.target.value||'0'))} /></label>
      <button onClick={gen}>توليد خطاب</button>
      <pre>{txt}</pre>
    </div>
  </main>)
}
