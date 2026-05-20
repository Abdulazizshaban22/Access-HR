
// web/app/agent/console/page.tsx
'use client'
import { useEffect, useState } from 'react'
type Ticket = { id:string, subject:string, status:string, priority?:string }
export default function Page(){
  const [list,setList]=useState<Ticket[]>([])
  useEffect(()=>{ (async()=>{ const r=await fetch('/api/servicedesk/tickets'); setList(await r.json()) })() },[])
  return (<main style={{padding:24}}>
    <h1>Agent Console</h1>
    <table style={{width:'100%', borderCollapse:'collapse'}}>
      <thead><tr><th>ID</th><th>الموضوع</th><th>الحالة</th><th>الأولوية</th></tr></thead>
      <tbody>
        {list.map(x=>(<tr key={x.id}><td>{x.id}</td><td>{x.subject}</td><td>{x.status}</td><td>{x.priority||'-'}</td></tr>))}
      </tbody>
    </table>
  </main>)
}
