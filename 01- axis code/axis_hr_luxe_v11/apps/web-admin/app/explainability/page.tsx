'use client';
import { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
Chart.register(BarElement, CategoryScale, LinearScale, Tooltip, Legend);

const AI_BASE = process.env.NEXT_PUBLIC_AI_BASE || 'https://ai.local';

export default function Explainability() {
  const [input, setInput] = useState<any>({ engagement:0.35, burnout:0.8, tenure_months:4, avg_lateness:25, overtime_hours:12, n_absences_30d:3, salary:6000, department_id:2 });
  const [data, setData] = useState<any>(null);

  async function run() {
    const res = await fetch(`${AI_BASE}/explain/attrition`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ X:[input] })});
    const js = await res.json(); setData(js);
  }

  const labels = data?.features || [];
  const shap = data?.shap_values ? data.shap_values[0] : [];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-semibold">Explainability (SHAP)</h2>
      <button className="px-4 py-2 rounded bg-white/10" onClick={run}>شرح القرار</button>
      {data && (
        <div className="card p-6">
          <Bar data={{ labels, datasets: [{ label:'SHAP impact', data: shap }] }} options={{ responsive:true, scales:{ y:{ beginAtZero:true }}}} />
          <p className="mt-4 text-sm opacity-80">Base value: {data.base_value ?? '—'}</p>
        </div>
      )}
    </div>
  );
}
