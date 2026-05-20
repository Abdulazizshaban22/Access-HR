'use client';
import { useState } from 'react';

export default function Copilot(){
  const [msg,setMsg]=useState('ارفع ملخص حضور الموظف 123 لشهر نوفمبر');
  const [res,setRes]=useState<any>(null);
  const [rec,setRec]=useState(false);

  async function send(){
    const r = await fetch('/api/copilot', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ message: msg, context:{ employee_id: '123', month: '2025-11' } }) });
    setRes(await r.json());
  }

  async function sendAudio(blob: Blob){
    const fd = new FormData();
    fd.append('file', blob, 'voice.webm');
    const r = await fetch('/api/copilot/stt', { method:'POST', body: fd });
    const js = await r.json();
    setMsg(js.text || '');
  }

  async function record(){
    if(rec){ return; }
    const stream = await navigator.mediaDevices.getUserMedia({ audio:true });
    const mr = new MediaRecorder(stream);
    const chunks: BlobPart[] = [];
    mr.ondataavailable = e=> chunks.push(e.data);
    mr.onstop = async ()=>{
      const blob = new Blob(chunks, { type: 'audio/webm' });
      await sendAudio(blob);
      setRec(false);
    };
    mr.start();
    setRec(true);
    setTimeout(()=>mr.stop(), 3500);
  }

  return (
    <div className="p-6 space-y-4 max-w-3xl mx-auto">
      <h1 className="text-2xl font-semibold">Axis Copilot Pro</h1>
      <div className="bg-white/60 rounded-xl p-4">
        <div className="flex gap-2">
          <input value={msg} onChange={e=>setMsg(e.target.value)} className="border rounded px-2 py-1 flex-1" />
          <button onClick={send} className="px-3 py-1.5 bg-black text-white rounded">Send</button>
          <button onClick={record} className="px-3 py-1.5 rounded border">{rec?'Recording…':'🎙️ Speak'}</button>
        </div>
      </div>
      {res && <pre className="text-xs bg-white/60 rounded-xl p-4 overflow-x-auto">{JSON.stringify(res,null,2)}</pre>}
    </div>
  );
}
