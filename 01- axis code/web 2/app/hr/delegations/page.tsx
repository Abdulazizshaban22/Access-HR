'use client'
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
export default function DelegationsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  async function load() {
    try { setItems(await api('/hr/delegations')); } catch (e:any) { setError(e.message); }
  }
  useEffect(() => { load() }, []);
  async function onSubmit(e:any) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload:any = Object.fromEntries(form.entries());
    // cast numbers
    Object.keys(payload).forEach(k => { if(['hours','days','allowance'].includes(k)) payload[k]=Number(payload[k]); });
    try { await api('/hr/delegations', { method:'POST', body: JSON.stringify(payload) }); e.currentTarget.reset(); load(); }
    catch(e:any){ setError(e.message); }
  }
  return (<main>
    <h2>Delegations — CRUD</h2>
    {error && <p style={color:'red'}>{error}</p>}
    <form onSubmit={onSubmit}>
      <label>employeeId <input name="employeeId" type="text" /></label><br/><label>destination <input name="destination" type="text" /></label><br/><label>start <input name="start" type="datetime-local" /></label><br/><label>end <input name="end" type="datetime-local" /></label><br/><label>allowance <input name="allowance" type="number" /></label><br/><label>purpose <input name="purpose" type="text" /></label><br/><label>status <input name="status" type="text" /></label><br/>
      <button type="submit">إضافة</button>
    </form>
    <hr/>
    <table><thead><tr><th>ID</th><th>employeeId</th><th>destination</th><th>start</th><th>end</th><th>allowance</th><th>purpose</th><th>status</th></tr></thead>
    <tbody>{items.map((it:any)=>(<tr key={it.id}><td>{it.id}</td><td>{it.employeeId}</td><td>{it.destination}</td><td>{it.start}</td><td>{it.end}</td><td>{it.allowance}</td><td>{it.purpose}</td><td>{it.status}</td></tr>))}</tbody></table>
  </main>);
}
