
'use client'
import { useState } from 'react'

export default function Contact(){
  const [name,setName] = useState(''); const [email,setEmail]=useState(''); const [msg,setMsg]=useState('')
  const [sent,setSent] = useState(false)
  async function submit(){
    const r = await fetch('/api/contact',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name,email,msg }) })
    if(r.ok) setSent(true)
  }
  return (
    <main className="container py-10">
      <h1 className="text-2xl font-semibold">تواصل معنا</h1>
      <div className="mt-6 max-w-md space-y-3">
        <input className="input" placeholder="الاسم" value={name} onChange={e=>setName(e.target.value)} />
        <input className="input" placeholder="البريد" value={email} onChange={e=>setEmail(e.target.value)} />
        <textarea className="input min-h-32" placeholder="رسالتك" value={msg} onChange={e=>setMsg(e.target.value)} />
        <button className="btn" onClick={submit}>إرسال</button>
        {sent && <p className="text-green-500">تم الإرسال ✅</p>}
      </div>
    </main>
  )
}
