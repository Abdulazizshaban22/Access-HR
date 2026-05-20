'use client';
import {useState, useMemo} from 'react';
import {useTranslations} from 'next-intl';

type Tier = 'starter'|'business'|'enterprise'|'sov';

const BASE: Record<Tier, number> = {
  starter: 499,
  business: 1499,
  enterprise: 3999,
  sov: 0
};

export default function PricingCalculator(){
  const t = useTranslations();
  const [billing, setBilling] = useState<'m'|'y'>('m');
  const [tier, setTier] = useState<Tier>('business');
  const [aiSeats, setAiSeats] = useState(5);
  const [connectors, setConnectors] = useState(2);
  const [support, setSupport] = useState(false);

  const monthly = useMemo(()=>{
    let base = BASE[tier];
    const addons = (aiSeats * 25) + (connectors * 49) + (support ? 999 : 0);
    let total = base + addons;
    if (tier==='sov') total = 15000 + addons; // floor for sovereign
    if (billing==='y') total = total * 0.9; // 10% off yearly
    return Math.round(total);
  }, [billing, tier, aiSeats, connectors, support]);

  return (
    <section className="container py-10 space-y-6">
      <h2 className="text-2xl font-semibold">{t('calculator.title')}</h2>

      <div className="glass p-6 grid md:grid-cols-3 gap-6">
        <div>
          <label className="block">{t('calculator.billing')}</label>
          <div className="mt-2 flex gap-2">
            <button className={`btn ${billing==='m'?'bg-white/20':''}`} onClick={()=>setBilling('m')}>{t('calculator.monthly')}</button>
            <button className={`btn ${billing==='y'?'bg-white/20':''}`} onClick={()=>setBilling('y')}>{t('calculator.yearly')}</button>
          </div>

          <label className="block mt-6">{t('calculator.tier')}</label>
          <select className="mt-2 w-full" value={tier} onChange={e=>setTier(e.target.value as Tier)}>
            <option value="starter">Starter</option>
            <option value="business">Business</option>
            <option value="enterprise">Enterprise</option>
            <option value="sov">Sovereign+</option>
          </select>
        </div>

        <div>
          <label className="block">{t('calculator.aiSeats')} (25 SAR)</label>
          <input type="range" min={0} max={50} value={aiSeats} onChange={e=>setAiSeats(parseInt(e.target.value))} className="w-full"/>
          <div className="text-white/70">{aiSeats}</div>

          <label className="block mt-6">{t('calculator.connectors')} (49 SAR)</label>
          <input type="range" min={0} max={20} value={connectors} onChange={e=>setConnectors(parseInt(e.target.value))} className="w-full"/>
          <div className="text-white/70">{connectors}</div>
        </div>

        <div>
          <label className="block">{t('calculator.support')}</label>
          <div className="mt-2">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={support} onChange={e=>setSupport(e.target.checked)}/>
              <span>+999 SAR</span>
            </label>
          </div>
          <div className="mt-8 glass p-4">
            <div className="text-sm text-white/70">{t('calculator.total')}</div>
            <div className="text-3xl font-semibold mt-1">{monthly.toLocaleString()} {t('calculator.sar')}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
