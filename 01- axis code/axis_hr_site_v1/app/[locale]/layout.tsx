import '../globals.css';
import {ReactNode} from 'react';
import {NextIntlClientProvider} from 'next-intl';
import {notFound} from 'next/navigation';
import {getMessages} from 'next-intl/server';

export const dynamic = 'force-static';

export const metadata = {
  title: 'Axis HR',
  description: 'AI + Compliance + Sovereign HR platform',
};

export default async function LocaleLayout({
  children, params: {locale}
}: {children: ReactNode; params: {locale: string}}) {
  const messages = await getMessages();
  const isRTL = locale.startsWith('ar');
  if (!['ar','en'].includes(locale)) notFound();

  return (
    <html lang={locale} dir={isRTL?'rtl':'ltr'}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
