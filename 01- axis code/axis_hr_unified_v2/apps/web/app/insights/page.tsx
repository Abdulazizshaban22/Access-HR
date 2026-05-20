
'use client'
import { useEffect, useState } from 'react';

type KPIs = {
  headcount: number;
  attendanceRate: number;
  avgLatenessMinutes: number;
  outOfFenceEvents: number;
  absenceRateProxy: number;
};

export default function Insights() {
  const [data, setData] = useState<KPIs|null>(null);
  useEffect(()=> {
    fetch(process.env.NEXT_PUBLIC_API_URL + '/insights/kpis', { credentials: 'include' })
      .then(r=>r.json()).then(setData).catch(()=>{});
  },[]);
  if (!data) return <div style={{padding:24}}>Loading KPIs…</div>;
  return (
    <main style={{padding:24}}>
      <h1>HR Insights</h1>
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:16}}>
        <Card title="Headcount" value={data.headcount}/>
        <Card title="Attendance %" value={data.attendanceRate.toFixed(2)}/>
        <Card title="Avg Lateness (min)" value={data.avgLatenessMinutes.toFixed(2)}/>
        <Card title="Out-of-Fence" value={data.outOfFenceEvents}/>
        <Card title="Absence % (proxy)" value={data.absenceRateProxy.toFixed(2)}/>
      </div>
    </main>
  )
}
function Card({title, value}:{title:string, value:any}) {
  return <div style={{border:'1px solid #ddd', padding:16, borderRadius:8}}>
    <div style={{fontSize:12, opacity:.7}}>{title}</div>
    <div style={{fontSize:28, fontWeight:700}}>{value}</div>
  </div>
}
