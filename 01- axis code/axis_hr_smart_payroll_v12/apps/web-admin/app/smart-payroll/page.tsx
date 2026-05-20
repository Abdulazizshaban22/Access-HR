'use client';
import { useState } from 'react';

export default function SmartPayroll(){
  const [log,setLog] = useState<string>('');
  const base = process.env.NEXT_PUBLIC_AI_PAYROLL || 'http://localhost:8001';
  async function loadAndTrain(){
    // In production replace with API that forwards to ai-payroll
    await fetch(base+'/ts/upsert', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify([
      { ds: '2024-10-01', total_payroll: 160000 }
    ])});
    await fetch(base+'/forecast/train', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ algo:'sarimax', order:[1,1,1], seasonal_order:[0,0,0,0] })});
    const pred = await fetch(base+'/forecast/predict', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ horizon: 6 })}).then(r=>r.json());
    setLog(JSON.stringify(pred,null,2));
  }
  async function detect(){
    const res = await fetch(base+'/anomaly/detect', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ top_k: 10 })}).then(r=>r.json());
    setLog(JSON.stringify(res,null,2));
  }
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold">Smart Payroll AI (v12)</h1>
      <div className="flex gap-3 mt-4">
        <button onClick={loadAndTrain} className="px-4 py-2 rounded bg-black text-white">Train & Forecast</button>
        <button onClick={detect} className="px-4 py-2 rounded border">Detect Anomalies</button>
      </div>
      <pre className="mt-6 p-4 bg-neutral-100 rounded text-xs overflow-auto">{log}</pre>
    </div>
  )
}
