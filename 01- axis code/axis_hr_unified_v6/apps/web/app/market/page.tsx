
'use client'
import { useEffect, useState } from 'react';

export default function Market() {
  const [services, setServices] = useState<any[]>([]);
  useEffect(()=> {
    fetch(process.env.NEXT_PUBLIC_API_URL + '/marketplace/services', { credentials: 'include' })
      .then(r=>r.json()).then(setServices).catch(()=>{});
  },[]);
  return (
    <main style={{padding:24}}>
      <h1>HR Marketplace</h1>
      <ul>
        {services.map(s=> (
          <li key={s.id} style={{marginBottom:12}}>
            <b>{s.title}</b> — {s.category} — {s.priceSar ?? '—'} SAR
            <div style={{opacity:.7}}>{s.description}</div>
          </li>
        ))}
      </ul>
    </main>
  )
}
