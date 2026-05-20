'use client'
import { useEffect } from 'react'
import { api } from '../../lib/api'
import { Chart, BarElement, CategoryScale, LinearScale } from 'chart.js'
Chart.register(BarElement, CategoryScale, LinearScale)
export default function Absence(){
  useEffect(()=>{ (async()=>{
    const rows = await api('/hr/leaves') // assume {date,type,employeeId}
    const byMonth: Record<string, number> = {}
    rows.forEach((r:any)=>{
      const m=(r.date||'').slice(0,7)
      byMonth[m]=(byMonth[m]||0)+1
    })
    const labels = Object.keys(byMonth).sort(); const data = labels.map(l=>byMonth[l])
    const ctx=(document.getElementById('absChart') as HTMLCanvasElement).getContext('2d')!
    new Chart(ctx,{type:'bar', data:{labels, datasets:[{label:'طلبات الغياب', data}]}})
  })() },[])
  return <main><h3>لوحة الغياب</h3><canvas id="absChart" width="640" height="240"></canvas></main>
}
