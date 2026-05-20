
// web/app/admin/skills/page.tsx
'use client'
import { useState } from 'react'
export default function Page(){
  const [text,setText] = useState('أعمل على تحليلات الموارد ورواتب')
  const [res,setRes] = useState<any[]>([])
  async function infer(){
    const r = await fetch('/api/skills/infer-from-text',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ text }) })
    setRes(await r.json())
  }
  return (<main style={{padding:24}}>
    <h1>Skills Graph</h1>
    <textarea value={text} onChange={e=>setText(e.target.value)} rows={5} style={{width:'100%'}} />
    <button onClick={infer}>استنتاج مهارات</button>
    <pre>{JSON.stringify(res,null,2)}</pre>
  </main>)
}
