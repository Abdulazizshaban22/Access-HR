
'use client'
import { useEffect, useState } from 'react';

export default function OnboardingPage(){
  const [tasks, setTasks] = useState<any[]>([]);
  const [title, setTitle] = useState('تجهيز عقد العمل عبر قوى');
  const employee_id = 'E-1001';

  async function load(){
    const r = await fetch(`/api/onboarding?employee_id=${employee_id}`);
    const j = await r.json(); setTasks(j.tasks || []);
  }
  async function add(){
    const r = await fetch('/api/onboarding', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ employee_id, title }) });
    await r.json(); setTitle(''); load();
  }
  useEffect(() => { load(); }, []);

  return (
    <main className="container py-8">
      <h1 className="text-2xl font-semibold">Onboarding Wizard</h1>
      <div className="mt-4 flex gap-2">
        <input className="input" placeholder="اكتب مهمة" value={title} onChange={e=>setTitle(e.target.value)} />
        <button className="btn" onClick={add}>إضافة</button>
      </div>
      <ul className="mt-6 space-y-2">
        {tasks.map((t:any)=>(<li key={t.id} className="p-3 rounded bg-white/5">{t.title}</li>))}
      </ul>
    </main>
  )
}
