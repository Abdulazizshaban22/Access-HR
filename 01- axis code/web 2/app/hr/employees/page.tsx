'use client'
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
export default function EmployeesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [error, setError] = useState<string>('');
  async function load() {
    try { setItems(await api('/hr/employees')); } catch (e:any) { setError(e.message); }
  }
  useEffect(() => { load() }, []);
  async function onSubmit(e:any) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload:any = Object.fromEntries(form.entries());
    // cast numbers
    Object.keys(payload).forEach(k => { if(['hours','days','allowance'].includes(k)) payload[k]=Number(payload[k]); });
    try { await api('/hr/employees', { method:'POST', body: JSON.stringify(payload) }); e.currentTarget.reset(); load(); }
    catch(e:any){ setError(e.message); }
  }
  return (<main>
    <h2>Employees — CRUD</h2>
    {error && <p style={color:'red'}>{error}</p>}
    <form onSubmit={onSubmit}>
      <label>personNo <input name="personNo" type="text" /></label><br/><label>firstName <input name="firstName" type="text" /></label><br/><label>lastName <input name="lastName" type="text" /></label><br/><label>email <input name="email" type="text" /></label><br/><label>status <input name="status" type="text" /></label><br/><label>grade <input name="grade" type="text" /></label><br/>
      <button type="submit">إضافة</button>
    </form>
    <hr/>
    <table><thead><tr><th>ID</th><th>personNo</th><th>firstName</th><th>lastName</th><th>email</th><th>status</th><th>grade</th></tr></thead>
    <tbody>{items.map((it:any)=>(<tr key={it.id}><td>{it.id}</td><td>{it.personNo}</td><td>{it.firstName}</td><td>{it.lastName}</td><td>{it.email}</td><td>{it.status}</td><td>{it.grade}</td></tr>))}</tbody></table>
  </main>);
}
