
'use client'
import { useState } from 'react';

export default function Copilot() {
  const [q, setQ] = useState('');
  const [a, setA] = useState<any>(null);
  const ask = async () => {
    const res = await fetch(process.env.NEXT_PUBLIC_API_URL + '/copilot/ask', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ query: q })
    });
    setA(await res.json());
  }
  return (
    <main style={{padding:24}}>
      <h1>HR Copilot</h1>
      <input value={q} onChange={e=>setQ(e.target.value)} placeholder="اسأل: كم عدد الموظفين؟" style={{padding:8, width:'60%'}}/>
      <button onClick={ask} style={{marginLeft:8}}>Ask</button>
      {a && <pre style={{marginTop:16, background:'#f7f7f7', padding:12}}>{JSON.stringify(a,null,2)}</pre>}
    </main>
  )
}
