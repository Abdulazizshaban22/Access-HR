import {useTranslations} from 'next-intl';

export default function Features(){
  const t = useTranslations();
  const items = [
    t('features.ai'),
    t('features.wps'),
    t('features.attendance'),
    t('features.market')
  ];
  return (
    <section className="container py-12">
      <h2 className="text-2xl font-semibold">{t('sections.features')}</h2>
      <div className="mt-6 grid md:grid-cols-2 gap-4">
        {items.map((x,i)=>(
          <div key={i} className="glass p-5">{x}</div>
        ))}
      </div>
    </section>
  );
}
