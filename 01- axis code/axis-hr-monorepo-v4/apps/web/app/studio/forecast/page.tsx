'use client'
import { useEffect, useState } from 'react';
export default function F(){ const [fc,setFc]=useState<number[]>([]); useEffect(()=>{ const series=[3,4,3,6,7,5,4,6,7,8,6,7]; fetch((process.env.NEXT_PUBLIC_AI_URL||'http://localhost:8008')+'/forecast',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({series,horizon:6})}).then(r=>r.json()).then(d=>setFc(d.forecast||[])); },[]); return <main><h3>تنبؤ (6 أشهر)</h3><pre>{JSON.stringify(fc,null,2)}</pre></main>; }
