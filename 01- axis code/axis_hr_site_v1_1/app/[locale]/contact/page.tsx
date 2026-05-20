'use client';
import {useState} from 'react';
import {useTranslations} from 'next-intl';

export default function ContactPage(){
  const t = useTranslations();
  const [ok, setOk] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string|undefined>();

  async function onSubmit(e: React.FormEvent<HTMLFormElement>){
    e.preventDefault();
    setLoading(true); setErr(undefined);
    const data = Object.fromEntries(new FormData(e.currentTarget).entries());
    try{
      const res = await fetch('/api/contact', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data)});
      const j = await res.json();
      if(!res.ok) throw new Error(j.error || 'Failed');
      setOk(true);
      e.currentTarget.reset();
    }catch(ex:any){ setErr(ex.message); }
    finally{ setLoading(false); }
  }

  return (
    <main className="container py-16">
      <h1 className="text-3xl font-semibold">{t('contact.title')}</h1>
      <form onSubmit={onSubmit} className="mt-8 grid md:grid-cols-2 gap-4">
        <div>
          <label>{t('contact.name')}</label>
          <input name="name" required placeholder=""/>
        </div>
        <div>
          <label>{t('contact.email')}</label>
          <input type="email" name="email" required placeholder=""/>
        </div>
        <div>
          <label>{t('contact.company')}</label>
          <input name="company" placeholder=""/>
        </div>
        <div>
          <label>{t('contact.size')}</label>
          <select name="size">
            <option value="1-10">1-10</option>
            <option value="11-50">11-50</option>
            <option value="51-200">51-200</option>
            <option value="200+">200+</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label>{t('contact.message')}</label>
          <textarea name="message" rows={5} required placeholder=""></textarea>
        </div>
        <div className="md:col-span-2 flex items-center gap-3">
          <button className="btn" disabled={loading}>{loading?'...':'Send'}</button>
          {ok && <span className="text-emerald-400">{t('contact.sent')}</span>}
          {err && <span className="text-red-400">{err}</span>}
        </div>
      </form>
    </main>
  );
}
