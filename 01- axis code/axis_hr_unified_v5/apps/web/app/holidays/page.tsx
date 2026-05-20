
'use client'
import { useState } from 'react';

export default function HolidayImport() {
  const [url, setUrl] = useState('');
  const [msg, setMsg] = useState('');
  const run = async () => {
    const r = await fetch(process.env.NEXT_PUBLIC_API_URL + '/holidays/import-ics', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ url })
    });
    const j = await r.json();
    setMsg(JSON.stringify(j));
  };
  return <main style={{padding:24}}>
    <h1>KSA Holidays — ICS Import</h1>
    <input placeholder="ICS URL" value={url} onChange={e=>setUrl(e.target.value)} style={{width:'60%'}}/>
    <button onClick={run} style={{marginLeft:8}}>Import</button>
    {msg && <pre style={{marginTop:12, background:'#f7f7f7', padding:12}}>{msg}</pre>}
  </main>;
}
