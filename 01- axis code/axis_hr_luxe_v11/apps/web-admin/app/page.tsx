'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="space-y-8">
      <motion.h1 initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:0.6}} className="text-3xl font-semibold">
        Axis HR — لوحة الإدارة (Luxe v11)
      </motion.h1>
      <div className="grid md:grid-cols-3 gap-6">
        <Link href="/explainability" className="card p-6 block">🔍 Explainability Dashboard</Link>
        <Link href="/fincore" className="card p-6 block">💸 FinCore (EOSB/Bonuses)</Link>
        <a href="/api-docs" className="card p-6 block">🔌 Integrations & OAuth</a>
      </div>
    </main>
  );
}
