'use client';
import { useEffect, useState } from 'react';

export default function Marketplace(){
  const [providers,setProviders]=useState<any[]>([]);
  const [result,setResult]=useState<any>(null);
  const [emp,setEmp]=useState(20);

  useEffect(()=>{ (async()=>{
    const r = await fetch('/api/marketplace'); const js = await r.json(); setProviders(js);
  })(); },[]);

  async function requestQuote(pid:string){
    const r = await fetch('/api/marketplace', { method:'POST', body: JSON.stringify({ provider_id: pid, service:'group_health_quote', payload:{ employee_count: emp } }) });
    setResult(await r.json());
  }

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold">HR Marketplace</h1>
      <div className="bg-white/60 rounded-xl p-4">
        <h2 className="font-medium mb-2">Providers</h2>
        <ul className="space-y-2">
          {providers.map(p=>(
            <li key={p.id} className="flex items-center justify-between border p-3 rounded">
              <div>
                <div className="font-medium">{p.name}</div>
                <div className="text-xs opacity-70">{p.type} • {p.region} • {p.capabilities?.join(', ')}</div>
              </div>
              <button onClick={()=>requestQuote(p.id)} className="px-3 py-1.5 rounded bg-black text-white">Get quote</button>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white/60 rounded-xl p-4">
        <h2 className="font-medium mb-2">Quick params</h2>
        <label className="text-sm">Employees</label>
        <input type="number" value={emp} onChange={e=>setEmp(parseInt(e.target.value||'0'))} className="border px-2 py-1 rounded ml-2 w-24" />
      </div>

      {result && (
        <div className="bg-white/60 rounded-xl p-4">
          <h2 className="font-medium mb-2">Quote</h2>
          <pre className="text-xs overflow-x-auto">{JSON.stringify(result, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
