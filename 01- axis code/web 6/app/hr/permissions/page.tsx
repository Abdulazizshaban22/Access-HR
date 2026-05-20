'use client'
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
export default function PermissionsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  async function load() {
    try { setItems(await api('/hr/permissions')); } catch (e:any) { setError(e.message); }
  }
  useEffect(() => { load() }, []);
  async function onSubmit(e:any) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload:any = Object.fromEntries(form.entries());
    // cast numbers
    Object.keys(payload).forEach(k => { if(['hours','days','allowance'].includes(k)) payload[k]=Number(payload[k]); });
    try { await api('/hr/permissions', { method:'POST', body: JSON.stringify(payload) }); e.currentTarget.reset(); load(); }
    catch(e:any){ setError(e.message); }
  }
  return (<main>
    <h2>Permissions — CRUD</h2>
    {error && <p style={color:'red'}>{error}</p>}
    <form onSubmit={onSubmit}>
      <label>employeeId <input name="employeeId" type="text" /></label><br/><label>date <input name="date" type="datetime-local" /></label><br/><label>hours <input name="hours" type="number" /></label><br/><label>reason <input name="reason" type="text" /></label><br/><label>status <input name="status" type="text" /></label><br/><label>approverId <input name="approverId" type="text" /></label><br/>
      <button type="submit">إضافة</button>
    </form>
    <hr/>
    <table><thead><tr><th>ID</th><th>employeeId</th><th>date</th><th>hours</th><th>reason</th><th>status</th><th>approverId</th></tr></thead>
    <tbody>{items.map((it:any)=>(<tr key={it.id}><td>{it.id}</td><td>{it.employeeId}</td><td>{it.date}</td><td>{it.hours}</td><td>{it.reason}</td><td>{it.status}</td><td>{it.approverId}</td></tr>))}</tbody></table>
  </main>);
}
