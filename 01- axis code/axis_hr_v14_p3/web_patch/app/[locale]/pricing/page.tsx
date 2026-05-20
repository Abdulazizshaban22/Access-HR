
'use client'
import { useState } from 'react'

type Mod = { id:string; name:string; price:number; desc:string }
const BASE:Mod[] = [
  { id:'attendance', name:'Smart Attendance', price:4, desc:'GeoFence + Selfie' },
  { id:'payroll', name:'Payroll & WPS', price:6, desc:'Payroll + WPS CSV' },
  { id:'performance', name:'OKRs & Reviews', price:5, desc:'OKR + 360' },
  { id:'ai', name:'Axis AI', price:7, desc:'Attrition + RAG' },
  { id:'market', name:'HR Marketplace', price:3, desc:'Vendors & Orders' },
]

export default function Pricing(){
  const [team, setTeam] = useState(25)
  const [sel, setSel] = useState<string[]>(['attendance','payroll'])

  const total = sel.map(id => BASE.find(m=>m.id===id)!.price).reduce((a,b)=>a+b,0) * team
  return (
    <main className="container py-10">
      <h1 className="text-2xl font-semibold">Axis HR — Pricing</h1>
      <p className="opacity-75 mt-1">السعر بالـSAR / مستخدم / شهر (تجميعي).</p>
      <div className="mt-6 grid md:grid-cols-2 gap-6">
        <div className="space-y-3">
          {BASE.map(m => (
            <label key={m.id} className="flex items-center gap-3">
              <input type="checkbox" checked={sel.includes(m.id)} onChange={(e)=>{
                if(e.target.checked) setSel([...sel, m.id]); else setSel(sel.filter(x=>x!==m.id))
              }} />
              <div>
                <div className="font-medium">{m.name} — {m.price} SAR</div>
                <div className="text-sm opacity-70">{m.desc}</div>
              </div>
            </label>
          ))}
        </div>
        <div className="p-6 rounded bg-white/5">
          <label className="block text-sm">عدد المستخدمين</label>
          <input type="range" min={5} max={500} value={team} onChange={e=>setTeam(parseInt(e.target.value))} />
          <div className="mt-2">الفريق: <b>{team}</b> مستخدم</div>
          <div className="mt-4 text-xl">المجموع الشهري: <b>{total.toFixed(2)}</b> SAR</div>
        </div>
      </div>
    </main>
  )
}
