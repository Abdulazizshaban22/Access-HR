
'use client'
import { useEffect, useState } from 'react';

export default function Marketplace(){
  const [data, setData] = useState<any>({ providers:[], listings:[] });
  const [status, setStatus] = useState<string>('');

  async function load(){
    const r = await fetch('/api/marketplace');
    const j = await r.json(); setData(j);
  }
  async function seed(){
    setStatus('seeding...');
    const p = await fetch('/api/marketplace',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ type:'provider', name:'Tawuniya', category:'insurance' }) }).then(r=>r.json());
    const l = await fetch('/api/marketplace',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ type:'listing', provider_id:p.provider.id, title:'خطة تأمين طبية - باقة الشركات', description:'شركة التعاونية للتأمين', price_cents: 199000, currency:'SAR', sku:'INS-TAW-001', features:['تغطية وطنية','شبكة واسعة'] }) }).then(r=>r.json());
    setStatus('done'); load();
  }

  useEffect(()=>{ load(); },[])

  return (
    <main className="container py-8">
      <h1 className="text-2xl font-semibold">HR Marketplace</h1>
      <div className="mt-4 flex gap-3">
        <button className="btn" onClick={seed}>إدراج مثال</button>
        <button className="btn" onClick={load}>تحديث</button>
      </div>
      <section className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.listings.map((l:any)=>(
          <div key={l.id} className="p-4 rounded bg-white/5">
            <h3 className="font-semibold">{l.title}</h3>
            <p className="text-sm opacity-80">{l.description}</p>
            <p className="mt-2">{(l.price_cents/100).toFixed(2)} {l.currency}</p>
          </div>
        ))}
      </section>
      <p className="mt-4 text-xs opacity-60">{status}</p>
    </main>
  )
}
