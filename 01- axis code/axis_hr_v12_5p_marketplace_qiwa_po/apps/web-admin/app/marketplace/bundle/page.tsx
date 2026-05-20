'use client';
import { useEffect, useState } from 'react';

export default function BundleConfigurator(){
  const [emp, setEmp] = useState(20);
  const [disc, setDisc] = useState(7.5);
  const [res, setRes] = useState<any>(null);

  async function calc(){
    const items = [
      { provider:'bupa', service:'group_health_quote', qty: emp },
      { provider:'tawuniya', service:'group_health_quote', qty: emp }
    ];
    const r = await fetch('/api/marketplace-pro/bundle', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ items, discounts: { tier_pct: disc } }) });
    setRes(await r.json());
  }
  useEffect(()=>{ calc(); },[]);

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold">HR Marketplace — Bundle Configurator</h1>
      <div className="bg-white/60 rounded-xl p-4 space-y-3">
        <div className="flex items-center gap-4">
          <label className="text-sm">Employees</label>
          <input type="number" value={emp} onChange={(e)=>setEmp(parseInt(e.target.value||'0'))} className="border px-2 py-1 rounded w-24"/>
          <label className="text-sm ml-4">Discount %</label>
          <input type="number" value={disc} onChange={(e)=>setDisc(parseFloat(e.target.value||'0'))} className="border px-2 py-1 rounded w-24"/>
          <button onClick={calc} className="px-3 py-1.5 bg-black text-white rounded">Recalculate</button>
        </div>
      </div>
      {res && (
        <div className="bg-white/60 rounded-xl p-4">
          <h2 className="font-medium mb-2">Quote Summary</h2>
          <pre className="text-xs overflow-x-auto">{JSON.stringify(res, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
