import {useTranslations} from 'next-intl';

const tiers = (t:any)=>[
  { key:'starter', price: '499 SAR/mo', features: ['Attendance GPS/Selfie','WPS PDFs','Qiwa-ready contracts','Employee files'] },
  { key:'business', price: '1,499 SAR/mo', features: ['All Starter','Smart Payroll AI (SHAP)','FinCore','Accounting OAuth (QB/Xero/Zoho)','HR Insights'] },
  { key:'enterprise', price: '3,999 SAR/mo', features: ['All Business','Axis Copilot Pro','HR Marketplace','Qiwa+GOSI+WPS official','RBAC/Keycloak','IFRS/XBRL reports'] },
  { key:'sov', price: 'Custom', features: ['All Enterprise','Sovereign hosting KSA','Graph HR Intelligence','24/7 Support','Customization & SLAs'] },
];

export default function PricingTable(){
  const t = useTranslations();
  const data = tiers(t);
  return (
    <section id="pricing" className="container py-16">
      <h2 className="text-2xl font-semibold">{t('pricing.title')}</h2>
      <div className="mt-6 grid md:grid-cols-4 gap-4">
        {data.map((card)=>(
          <div key={card.key} className="glass p-6 flex flex-col">
            <div className="text-lg font-semibold">{t(`pricing.${card.key}`)}</div>
            <div className="mt-1 text-white/70">{t('pricing.from')} {card.price}</div>
            <ul className="mt-4 space-y-2 text-sm text-white/80">
              {card.features.map((f:string,i:number)=>(<li key={i}>• {f}</li>))}
            </ul>
            <a href="/contact" className="btn mt-6">Start</a>
          </div>
        ))}
      </div>
    </section>
  );
}
