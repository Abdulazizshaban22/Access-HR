'use client'
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
export default function MinutesPage() {
  const [list, setList] = useState<any[]>([]);
  useEffect(()=>{ api('/hr/minutes').then(setList); }, []);
  return (<main>
    <h2>Axis Minutes</h2>
    <p>هذه صفحة عرض الاجتماعات المُلخصة (قريبًا: رفع ملف صوتي وتحويله إلى محضر).</p>
    <ul>{list.map(m => <li key={m.id}>{m.title} — {m.meetingAt}</li>)}</ul>
  </main>);
}
