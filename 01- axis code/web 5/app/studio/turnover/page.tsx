'use client'
import { useEffect } from 'react'
import { api } from '../../lib/api'
import { Chart, LineElement, PointElement, CategoryScale, LinearScale } from 'chart.js'
Chart.register(LineElement, PointElement, CategoryScale, LinearScale)
export default function Turnover(){
  useEffect(()=>{ (async()=>{
    const sep = await api('/hr/separations') // assume {date}
    const hires = await api('/hr/hires') // assume {date}
    const byMonth = (rows:any[])=>{ const m:Record<string,number>={}; rows.forEach(r=>{ const k=(r.date||'').slice(0,7); m[k]=(m[k]||0)+1 }); return m }
    const s=byMonth(sep), h=byMonth(hires)
    const months = Array.from(new Set([...Object.keys(s),...Object.keys(h)])).sort()
    const series = months.map(m=>({ m, rate: (s[m]||0) - (h[m]||0) })) // net change proxy
    const labels = series.map(x=>x.m), data = series.map(x=>x.rate)
    const ctx=(document.getElementById('toChart') as HTMLCanvasElement).getContext('2d')!
    new Chart(ctx,{type:'line', data:{labels, datasets:[{label:'صافي الدوران', data}]}})
  })() },[])
  return <main><h3>لوحة الدوران</h3><canvas id="toChart" width="640" height="240"></canvas></main>
}
