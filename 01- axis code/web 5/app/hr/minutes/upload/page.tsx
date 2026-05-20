
'use client'
import { useState } from 'react'
import { api } from '../../../lib/api'

export default function MinutesUpload(){
  const [file,setFile]=useState<File|null>(null)
  const [note,setNote]=useState('')
  const [consent,setConsent]=useState(false)
  const [createTasks,setCreateTasks]=useState(true)
  const [items,setItems]=useState<any[]>([])
  const ai = process.env.NEXT_PUBLIC_AI_URL || 'http://localhost:8008'
  async function submit(){
    if(!consent) { alert('يجب الموافقة على سياسة الخصوصية قبل الرفع'); return }
    if(!file) return
    const fd=new FormData(); fd.append('file',file)
    const tr=await fetch(ai+'/asr',{method:'POST',body:fd}).then(r=>r.json())
    const sum=await fetch(ai+'/summarize',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:tr.text})}).then(r=>r.json())
    const aiItems=await fetch(ai+'/action_items',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:tr.text})}).then(r=>r.json())
    setItems(aiItems.items||[])
    await api('/hr/minutes/ingest',{method:'POST',body:JSON.stringify({title:'اجتماع',meetingAt:new Date().toISOString(),participants:'',audioUrl:'uploaded',transcript:tr.text,summary:sum.summary, createTasksFromSummary: createTasks, extractedItems: aiItems.items||[] })})
    setNote('تم رفع وتفريغ المحضر')
  }
  return <main>
    <h3>رفع تسجيل اجتماع</h3>
    <label><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)} /> أوافق على سياسة الخصوصية (PDPL).</label>
    <br/>
    <label><input type="checkbox" checked={createTasks} onChange={e=>setCreateTasks(e.target.checked)} /> إنشاء مهام تلقائيًا من الملخص</label>
    <div style={{marginTop:'.5rem'}}>
      <input type="file" accept="audio/*" onChange={e=>setFile(e.target.files?.[0]||null)} />
      <button className="button" onClick={submit}>رفع وتفريغ</button>
    </div>
    <p>{note}</p>
    {items?.length>0 && <div className="card"><h4>عناصر الإجراء المستخرجة</h4><ul>{items.map((it,i)=>(<li key={i}>{it.title} {it.owner?`— ${it.owner}`:''} {it.due?`(موعد: ${it.due})`:''}</li>))}</ul></div>}
  </main>
}
