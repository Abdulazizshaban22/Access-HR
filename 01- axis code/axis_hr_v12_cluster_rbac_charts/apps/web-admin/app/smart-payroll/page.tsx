'use client';
import { useEffect, useState } from 'react';
import { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, BarController, BarElement, Legend, Tooltip } from 'chart.js';

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Filler, BarController, BarElement, Legend, Tooltip);

export default function SmartPayroll(){
  const [forecast, setForecast] = useState<any>(null);
  const [anoms, setAnoms] = useState<any[]>([]);
  const [ready, setReady] = useState(false);

  async function trainAndPredict(){
    await fetch('/api/smart-payroll/forecast/train', { method:'POST', body: JSON.stringify({ algo:'sarimax' }) });
    const pred = await fetch('/api/smart-payroll/forecast/predict', { method:'POST', body: JSON.stringify({ horizon: 12 }) }).then(r=>r.json());
    setForecast(pred);
  }

  async function detect(){
    const res = await fetch('/api/smart-payroll/anomaly/detect', { method:'POST', body: JSON.stringify({ top_k: 30 }) }).then(r=>r.json());
    if(res?.rows) setAnoms(res.rows);
  }

  useEffect(()=>{
    (async()=>{
      await trainAndPredict(); await detect(); setReady(true);
    })();
  },[]);

  useEffect(()=>{
    if(!ready || !forecast) return;
    const ctx = (document.getElementById('fc') as HTMLCanvasElement).getContext('2d')!;
    const labels = Array.from({length: forecast.mean.length}, (_,i)=>`M+${i+1}`);
    const upper = forecast.conf_int.map((x:any)=> x[1]);
    const lower = forecast.conf_int.map((x:any)=> x[0]);
    const chart = new Chart(ctx, {
      type:'line',
      data:{
        labels,
        datasets:[
          { label:'Forecast', data: forecast.mean, borderWidth:2, tension:.25 },
          { label:'Upper', data: upper, borderWidth:0.5, pointRadius:0, fill:'+1' },
          { label:'Lower', data: lower, borderWidth:0.5, pointRadius:0, fill:false }
        ]
      },
      options:{ responsive:true, plugins:{ legend:{ position:'bottom' } } }
    });
    return ()=> chart.destroy();
  },[ready, forecast]);

  useEffect(()=>{
    if(!ready || !anoms?.length) return;
    const ctx = (document.getElementById('an') as HTMLCanvasElement).getContext('2d')!;
    const labels = anoms.map((r:any)=> r.employee_id || r.employeeId);
    const data = anoms.map((r:any)=> r.anomaly_score);
    const chart = new Chart(ctx, {
      type:'bar',
      data:{ labels, datasets:[{ label:'Anomaly score', data }] },
      options:{ responsive:true, plugins:{ legend:{ display:false }}, scales:{ x:{ ticks:{ display:false }}} }
    });
    return ()=> chart.destroy();
  },[ready, anoms]);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Smart Payroll AI</h1>
        <p className="text-sm opacity-70">Forecast + Confidence band • Top anomalous employees</p>
      </div>

      <section className="bg-white/60 backdrop-blur rounded-xl p-4 shadow">
        <h2 className="font-medium mb-2">Forecast (12 months)</h2>
        <canvas id="fc" height="120"></canvas>
      </section>

      <section className="bg-white/60 backdrop-blur rounded-xl p-4 shadow">
        <h2 className="font-medium mb-2">Top anomalies</h2>
        <canvas id="an" height="120"></canvas>
      </section>
    </div>
  );
}
