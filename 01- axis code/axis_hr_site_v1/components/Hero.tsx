'use client';
import {motion} from 'motion/react';
import {useTranslations} from 'next-intl';

export default function Hero() {
  const t = useTranslations();
  return (
    <section className="container py-20">
      <div className="grid md:grid-cols-2 gap-8 items-center">
        <motion.div
          initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{duration:.7}}>
          <span className="badge">{t('brand')}</span>
          <h1 className="mt-4 text-4xl md:text-5xl font-semibold tracking-tight">{t('tagline')}</h1>
          <p className="mt-4 text-white/70 leading-8">{t('hero.pitch')}</p>
          <div className="mt-8 flex gap-3">
            <a href="#pricing" className="btn">{t('cta.getStarted')}</a>
            <a href="/contact" className="btn">{t('cta.contact')}</a>
          </div>
        </motion.div>
        <motion.div
          initial={{opacity:0, scale:.96}} animate={{opacity:1, scale:1}} transition={{duration:.6, delay:.15}}>
          <div className="glass p-6">
            <div className="aspect-video rounded-xl bg-gradient-to-br from-white/10 to-white/5 grid place-content-center">
              <div className="text-center">
                <div className="text-sm uppercase tracking-widest opacity-70">Axis HR</div>
                <div className="mt-1 text-2xl font-semibold">AI • Compliance • Sovereignty</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
