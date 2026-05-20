'use client'
import { useEffect } from 'react'
import { api } from '../../lib/api'
import { Chart, BarElement, CategoryScale, LinearScale } from 'chart.js'
Chart.register(BarElement, CategoryScale, LinearScale)
export default function Recruiting(){
  useEffect(()=>{ (async()=>{
    const apps = await api('/hr/applications') // assume {stage}
    const stages = ['Applied','Screen','Interview','Offer','Hired','Rejected']
    const cnt = stages.map(s=> apps.filter((a:any)=>a.stage===s).length )
    const ctx=(document.getElementById('recChart') as HTMLCanvasElement).getContext('2d')!
    new Chart(ctx,{type:'bar', data:{labels: stages, datasets:[{label:'عدد المرشحين', data: cnt}]}})
  })() },[])
  return <main><h3>لوحة التوظيف</h3><canvas id="recChart" width="640" height="240"></canvas></main>
}
