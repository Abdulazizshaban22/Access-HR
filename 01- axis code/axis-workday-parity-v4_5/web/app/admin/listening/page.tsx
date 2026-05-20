
// web/app/admin/listening/page.tsx
'use client'
import { useEffect, useState } from 'react'
export default function Page(){
  const [drivers,setDrivers]=useState<any[]>([])
  useEffect(()=>{ (async()=>{
    const r=await fetch('/api/listening/drivers'); setDrivers(await r.json())
  })() },[])
  return (<main style={{padding:24}}>
    <h1>Continuous Listening (Drivers)</h1>
    <pre>{JSON.stringify(drivers,null,2)}</pre>
  </main>)
}
