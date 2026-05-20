'use client'
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
export default function PlannerPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [msg, setMsg] = useState('');
  const load = async () => setTasks(await api('/hr/planner/tasks'));
  useEffect(()=>{ load(); }, []);
  const assign = async () => { const r = await api('/hr/planner/auto-assign', { method:'POST' }); setMsg(JSON.stringify(r)); load(); };
  return (<main>
    <h2>Axis Planner</h2>
    <button onClick={assign}>توزيع تلقائي للمهام</button>
    {msg && <p>{msg}</p>}
    <ul>{tasks.map(t => <li key={t.id}>{t.title} — {t.status} — assignee:{t.assigneeId||'-'}</li>)}</ul>
  </main>);
}
