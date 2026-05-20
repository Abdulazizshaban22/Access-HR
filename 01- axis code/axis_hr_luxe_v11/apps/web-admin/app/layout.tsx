import './globals.css';
import type { ReactNode } from 'react';

export const metadata = { title: 'Axis Admin', description: 'Axis HR Luxe — Admin' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        <div className="mx-auto max-w-7xl p-6">{children}</div>
      </body>
    </html>
  );
}
