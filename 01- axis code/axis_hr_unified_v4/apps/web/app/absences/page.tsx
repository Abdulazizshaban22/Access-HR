
'use client'
import { useEffect, useState } from 'react';

export default function Absences() {
  const [data, setData] = useState<any|null>(null);
  useEffect(()=>{
    fetch(process.env.NEXT_PUBLIC_API_URL + '/shifts/absences', { credentials: 'include' })
      .then(r=>r.json()).then(setData).catch(()=>{});
  },[]);
  if (!data) return <div style={{padding:24}}>Loading official absences…</div>;
  return <main style={{padding:24}}>
    <h1>Official Absences</h1>
    <div style={{margin:'12px 0'}}>Org Absence %: <b>{data.totals.absenceRate}</b> — Scheduled: {data.totals.scheduled}, Absent: {data.totals.absences}</div>
    <table style={{width:'100%', borderCollapse:'collapse'}}>
      <thead><tr><th align="left">Employee</th><th>Scheduled</th><th>Present</th><th>Absent</th><th>Absence %</th></tr></thead>
      <tbody>
        {data.employees.map((e:any)=>(
          <tr key={e.employeeId}><td>{e.name || e.employeeId}</td><td align="center">{e.scheduledShifts}</td><td align="center">{e.attended}</td><td align="center">{e.absences}</td><td align="center">{e.absenceRate}</td></tr>
        ))}
      </tbody>
    </table>
  </main>;
}
