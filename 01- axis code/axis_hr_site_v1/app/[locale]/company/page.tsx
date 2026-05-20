import {useTranslations} from 'next-intl';

export default function CompanyPage(){
  const t = useTranslations();
  return (
    <main className="container py-16 space-y-8">
      <h1 className="text-3xl font-semibold">{t('company.title')}</h1>
      <section className="glass p-6">
        <h2 className="text-xl font-semibold">{t('company.vision')}</h2>
        <p className="mt-2 text-white/70">{t('company.vision.txt')}</p>
      </section>
      <section className="glass p-6">
        <h2 className="text-xl font-semibold">{t('company.mission')}</h2>
        <p className="mt-2 text-white/70">{t('company.mission.txt')}</p>
      </section>
      <section className="glass p-6">
        <h2 className="text-xl font-semibold">{t('company.values')}</h2>
        <p className="mt-2 text-white/70">{t('company.values.txt')}</p>
      </section>
    </main>
  );
}
