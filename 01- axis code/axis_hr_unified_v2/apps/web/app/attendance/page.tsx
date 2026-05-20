
'use client'
import { useState } from 'react';

export default function AttendanceTest() {
  const [msg, setMsg] = useState<any>(null);
  const [emp, setEmp] = useState('');
  const [lat, setLat] = useState<any>('');
  const [lng, setLng] = useState<any>('');
  const clock = async () => {
    const res = await fetch(process.env.NEXT_PUBLIC_API_URL + '/attendance/clock-in', {
      method: 'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ employeeId: emp, lat: lat?Number(lat):undefined, lng: lng?Number(lng):undefined })
    });
    setMsg(await res.json());
  }
  return (
    <main style={{padding:24}}>
      <h1>Clock-in (GeoFence + Grace)</h1>
      <input placeholder="Employee ID" value={emp} onChange={e=>setEmp(e.target.value)} />
      <input placeholder="Lat" value={lat} onChange={e=>setLat(e.target.value)} style={{marginLeft:8}}/>
      <input placeholder="Lng" value={lng} onChange={e=>setLng(e.target.value)} style={{marginLeft:8}}/>
      <button onClick={clock} style={{marginLeft:8}}>Clock-in</button>
      {msg && <pre style={{marginTop:16, background:'#f7f7f7', padding:12}}>{JSON.stringify(msg,null,2)}</pre>}
    </main>
  )
}
