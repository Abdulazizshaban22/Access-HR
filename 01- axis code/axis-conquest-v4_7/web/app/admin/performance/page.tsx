
// web/app/admin/performance/page.tsx
'use client'
import { useState } from 'react'
export default function Page(){
  const [reviewId,setReviewId]=useState<string>('')
  async function start(){
    const r = await fetch('/api/performance/reviews/start',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ cycleId:'C1', employeeId:'E1', managerId:'M1' }) })
    const j = await r.json(); setReviewId(j.id)
  }
  async function rate(){
    if(!reviewId) return
    await fetch('/api/performance/reviews/rate',{ method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ id: reviewId, rating:4, feedback:'أداء ممتاز مع فرص تحسين في التوثيق' }) })
  }
  return (<main style={{padding:24}}>
    <h1>Performance Suite</h1>
    <button onClick={start}>بدء تقييم</button>
    <button onClick={rate} disabled={!reviewId}>تقييم الآن</button>
    <p>Review ID: {reviewId||'-'}</p>
  </main>)
}
