
// web/app/(ess)/geofence/page.tsx
'use client'
import { useState } from 'react'
export default function Page(){
  const [lat,setLat]=useState<number|undefined>(undefined)
  const [lng,setLng]=useState<number|undefined>(undefined)
  const [res,setRes]=useState<any>(null)
  const zone = { lat:24.7136, lng:46.6753, radius: 250 } // Riyadh center demo
  async function check(){
    if(lat==null || lng==null) return
    const r = await fetch('/api/attendance/geofence/validate',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ lat, lng, zone }) })
    setRes(await r.json())
  }
  return (<main style={{padding:24}}>
    <h1>نطاق الحضور (Geofence)</h1>
    <p>اضبط إحداثياتك لاختبار القبول داخل النطاق (نصف قطر {zone.radius} م).</p>
    <div style={{display:'grid', gap:8, maxWidth:420}}>
      <label>Latitude <input type="number" value={lat??''} onChange={e=>setLat(parseFloat(e.target.value||'0'))}/></label>
      <label>Longitude <input type="number" value={lng??''} onChange={e=>setLng(parseFloat(e.target.value||'0'))}/></label>
      <button onClick={check}>تحقّق</button>
      <pre>{res? JSON.stringify(res,null,2): ''}</pre>
    </div>
  </main>)
}
