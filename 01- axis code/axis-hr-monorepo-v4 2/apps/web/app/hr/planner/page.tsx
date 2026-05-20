
'use client'
import { useEffect, useState } from 'react'
import { api } from '../../lib/api'

export default function Planner(){
  const [employees,setEmployees]=useState<any[]>([])
  const [tasks,setTasks]=useState<any[]>([])
  const ai = process.env.NEXT_PUBLIC_AI_URL || 'http://localhost:8008'

  useEffect(()=>{
    (async()=>{
      try{ setEmployees(await api('/hr/employees')||[]) }catch{}
      try{ setTasks(await api('/hr/tasks')||[]) }catch{}
    })()
  },[])

  async function smartSchedule(){
    const shifts = tasks.map((t:any)=>({ id: t.id, hours: t.estimateHours||8, skill: t.skill||null }))
    const emps = employees.map((e:any)=>({ id: e.id, skills: e.skills?.map((s:any)=>s.name)||[], max_hours: e.maxHours||40 }))
    const payload = { employees: emps, shifts }
    const resp = await fetch(ai + '/schedule', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(payload)}).then(r=>r.json())
    if(resp?.assignment?.length){
      await api('/hr/planner/apply', { method:'POST', body: JSON.stringify({ assignment: resp.assignment }) })
      alert('تم توزيع المهام تلقائيًا')
    }else{
      alert('تعذّر إيجاد جدولة مناسبة')
    }
  }

  return (<main>
    <h2>التخطيط الذكي</h2>
    <button className="button" onClick={smartSchedule}>توزيع تلقائي (CP-SAT)</button>
    <div className="card" style={{marginTop:'1rem'}}>
      <h3>الموظفون</h3>
      <ul>{employees.map(e=><li key={e.id}>{e.firstName} {e.lastName}</li>)}</ul>
    </div>
    <div className="card" style={{marginTop:'1rem'}}>
      <h3>المهام</h3>
      <ul>{tasks.map(t=><li key={t.id}>{t.title} — {t.estimateHours||8}h</li>)}</ul>
    </div>
  </main>)
}
