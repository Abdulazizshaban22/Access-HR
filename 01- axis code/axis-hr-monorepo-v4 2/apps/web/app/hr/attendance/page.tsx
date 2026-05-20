'use client'
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
export default function AttendancePage() {
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  async function load() {
    try { setItems(await api('/hr/attendance')); } catch (e:any) { setError(e.message); }
  }
  useEffect(() => { load() }, []);
  async function onSubmit(e:any) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload:any = Object.fromEntries(form.entries());
    // cast numbers
    Object.keys(payload).forEach(k => { if(['hours','days','allowance'].includes(k)) payload[k]=Number(payload[k]); });
    try { await api('/hr/attendance', { method:'POST', body: JSON.stringify(payload) }); e.currentTarget.reset(); load(); }
    catch(e:any){ setError(e.message); }
  }
  return (<main>
    <h2>Attendance — CRUD</h2>
    {error && <p style={color:'red'}>{error}</p>}
    <form onSubmit={onSubmit}>
      <label>employeeId <input name="employeeId" type="text" /></label><br/><label>date <input name="date" type="datetime-local" /></label><br/><label>checkIn <input name="checkIn" type="datetime-local" /></label><br/><label>checkOut <input name="checkOut" type="datetime-local" /></label><br/><label>method <input name="method" type="text" /></label><br/><label>geo <input name="geo" type="text" /></label><br/><label>notes <input name="notes" type="text" /></label><br/>
      <button type="submit">إضافة</button>
    </form>
    <hr/>
    <table><thead><tr><th>ID</th><th>employeeId</th><th>date</th><th>checkIn</th><th>checkOut</th><th>method</th><th>geo</th><th>notes</th></tr></thead>
    <tbody>{items.map((it:any)=>(<tr key={it.id}><td>{it.id}</td><td>{it.employeeId}</td><td>{it.date}</td><td>{it.checkIn}</td><td>{it.checkOut}</td><td>{it.method}</td><td>{it.geo}</td><td>{it.notes}</td></tr>))}</tbody></table>
  </main>);
}
