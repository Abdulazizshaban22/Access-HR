'use client';
import { useState } from 'react';

export default function AttritionDemo(){
  const [auc, setAuc] = useState<number|null>(null);
  const [score, setScore] = useState<number|null>(null);
  const [loading, setLoading] = useState(false);

  async function train(){
    setLoading(true);
    const records = [];
    for(let i=0;i<200;i++){
      records.push({
        employee_id: 'E'+i,
        tenure_months: Math.floor(Math.random()*120),
        avg_absence: Math.random()*2.0,
        salary: 7000 + Math.floor(Math.random()*4000),
        site: ['Riyadh','Jeddah','Dammam'][Math.floor(Math.random()*3)],
        left: Math.random() < 0.25 ? 1 : 0
      });
    }
    const res = await fetch('/api/ai/ai/attrition/train', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({records, target:'left', exclude:['employee_id']}) });
    const j = await res.json(); setAuc(j.auc ?? null); setLoading(false);
  }

  async function predict(){
    setLoading(true);
    const rec = { tenure_months: 30, avg_absence: 0.8, salary: 9200, site: 'Riyadh' };
    const res = await fetch('/api/ai/ai/attrition/predict', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({records:[rec]}) });
    const j = await res.json(); setScore(j.proba ? j.proba[0] : null); setLoading(false);
  }

  return (
    <main className="container py-10">
      <h1 className="text-2xl font-semibold">Attrition AI — Demo</h1>
      <div className="mt-6 flex gap-4">
        <button className="btn" onClick={train} disabled={loading}>Train (synthetic)</button>
        <button className="btn" onClick={predict} disabled={loading}>Predict</button>
      </div>
      <div className="mt-6 text-white/80">
        {auc!==null && <p>AUC: {auc.toFixed(3)}</p>}
        {score!==null && <p>Probability (sample): {(score*100).toFixed(1)}%</p>}
      </div>
    </main>
  );
}
