import type { Metadata } from 'next';
import '@/styles/globals.css';
import { PageShell } from '@/components/layout/page-shell';
import { ButtonLink } from '@/components/ui/button';
import { pageI18n } from '@/i18n/server';
import { fontClass } from './fonts';
import { THEME_SCRIPT, rootMetadata, rootViewport } from './metadata';

export const metadata: Metadata = rootMetadata;
export const viewport = rootViewport;

/** Exported as out/404.html. */
export default function GlobalNotFound() {
  const i18n = pageI18n('en');
  const t = i18n.t('common');
  const meta = i18n.t('meta');
  return (
    <html lang="en" dir="ltr" className={fontClass('en')} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <PageShell i18n={i18n} page="404">
          <h1 className="title-page">{t('notFound.title')}</h1>
          <p className="mt-3">{t('notFound.body')}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {['', 'unsafe', 'guides', 'helplines'].map((route) => (
              <ButtonLink key={route} href={`/en/${route ? `${route}/` : ''}`} variant="outline">
                {meta(`pages.${route || 'home'}.title`)}
              </ButtonLink>
            ))}
          </div>
        </PageShell>
      </body>
    </html>
  );
}
