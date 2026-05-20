
'use client'
import { useState } from 'react';

export default function Files() {
  const [emp, setEmp] = useState('');
  const [key, setKey] = useState('document.pdf');
  const [mode, setMode] = useState<'put'|'get'>('put');
  const [url, setUrl] = useState<string>('');

  const presign = async () => {
    const r = await fetch(process.env.NEXT_PUBLIC_API_URL + '/files/presign', {
      method:'POST', headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ employeeId: emp, key, mode, contentType:'application/octet-stream' })
    });
    const j = await r.json(); setUrl(j.url);
  };

  return <main style={{padding:24}}>
    <h1>Employee Files (MinIO)</h1>
    <div>
      <input placeholder="Employee ID" value={emp} onChange={e=>setEmp(e.target.value)} />
      <input placeholder="Key e.g. document.pdf" value={key} onChange={e=>setKey(e.target.value)} style={{marginLeft:8}}/>
      <select value={mode} onChange={e=>setMode(e.target.value as any)} style={{marginLeft:8}}>
        <option value="put">PUT (upload)</option>
        <option value="get">GET (download)</option>
      </select>
      <button onClick={presign} style={{marginLeft:8}}>Presign</button>
    </div>
    {url && <div style={{marginTop:12}}><a href={url} target="_blank" rel="noreferrer">Use presigned URL</a></div>}
  </main>;
}
