
// web/app/admin/surveys/page.tsx
'use client'
import { useState } from 'react'
export default function Page(){
  const [topic,setTopic]=useState('التواصل الداخلي')
  const [count,setCount]=useState(5)
  const [res,setRes]=useState<any>(null)
  async function gen(){
    const r = await fetch('/api/engagement/surveys/generate',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ topic, count, anonymous:true }) })
    setRes(await r.json())
  }
  return (<main style={{ padding:24 }}>
    <h1>استبيانات الموظفين (مدعومة بالذكاء)</h1>
    <div style={{ display:'grid', gap:8, maxWidth:520 }}>
      <label>الموضوع <input value={topic} onChange={e=>setTopic(e.target.value)} /></label>
      <label>عدد الأسئلة <input type="number" value={count} onChange={e=>setCount(parseInt(e.target.value||'0'))} /></label>
      <button onClick={gen}>توليد</button>
      <pre>{res? JSON.stringify(res,null,2): ''}</pre>
    </div>
  </main>)
}
