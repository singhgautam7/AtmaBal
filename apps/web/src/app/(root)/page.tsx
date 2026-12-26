import { LANGUAGES, defaultLocale } from '@/i18n/routing';
import { pageI18n } from '@/i18n/server';

const ready = LANGUAGES.filter((l) => l.ready).map((l) => l.code);

/** `/` goes to the saved language, or English. */
const REDIRECT = `var l;try{l=localStorage.getItem('lang')}catch(e){}location.replace('/'+(${JSON.stringify(ready)}.indexOf(l)>-1?l:'${defaultLocale}')+'/')`;

export default function RootRedirect() {
  const t = pageI18n(defaultLocale).t('common');
  return (
    <main className="flex min-h-dvh items-center justify-center p-6 text-ink-soft">
      <script dangerouslySetInnerHTML={{ __html: REDIRECT }} />
      <noscript>
        <meta httpEquiv="refresh" content={`0;url=/${defaultLocale}/`} />
      </noscript>
      <a href={`/${defaultLocale}/`} className="flex min-h-12 items-center">
        {t('loading')}
      </a>
    </main>
  );
}
