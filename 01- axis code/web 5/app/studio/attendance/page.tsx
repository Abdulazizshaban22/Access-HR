'use client'
import { useEffect } from 'react';
import { api } from '../../lib/api';
import { Chart, BarElement, CategoryScale, LinearScale } from 'chart.js'; Chart.register(BarElement, CategoryScale, LinearScale);
export default function Att(){ useEffect(()=>{ (async()=>{
  const rows = await api('/hr/attendance'); const byDay = {}; rows.forEach((r:any)=>{ const d=(r.date||'').slice(0,10); byDay[d]=(byDay[d]||0)+(r.checkIn&&r.checkOut?1:0); });
  const labels = Object.keys(byDay).sort(); const data = labels.map(l=>byDay[l]); const ctx=(document.getElementById('aChart') as HTMLCanvasElement).getContext('2d')!;
  new Chart(ctx,{type:'bar', data:{labels, datasets:[{label:'الحضور المكتمل', data}]} });
})(); },[]); return <main><h3>لوحة الحضور</h3><canvas id="aChart" width="640" height="240"></canvas></main>; }
