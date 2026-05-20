
// web/app/admin/kb/page.tsx
'use client'
import { useEffect, useState } from 'react'
type A = { id:string, title:string, body:string, locale:string }
export default function Page(){
  const [q,setQ]=useState(''); const [list,setList]=useState<A[]>([])
  async function search(){ const r=await fetch('/api/servicedesk/kb?q='+encodeURIComponent(q)); setList(await r.json()) }
  useEffect(()=>{ search() },[])
  return (<main style={{padding:24}}>
    <h1>إدارة قاعدة المعرفة</h1>
    <input placeholder="ابحث..." value={q} onChange={e=>setQ(e.target.value)} />
    <button onClick={search}>بحث</button>
    <ul>{list.map(a=>(<li key={a.id}><b>{a.title}</b> — {a.body}</li>))}</ul>
  </main>)
}
