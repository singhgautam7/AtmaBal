import Link from 'next/link';
import type { ReactNode } from 'react';
import { TextProvider } from '@/i18n/client';
import { getLanguage } from '@/i18n/routing';
import type { PageI18n } from '@/i18n/server';
import { parentHref } from '@/components/install/back-href';
import { Install } from '@/components/install/install';
import { IconLock } from '@/components/icons';
import { cn } from '@/lib/cn';
import { Header } from './header';
import { FOOT } from './nav';
import { NavLoading } from './nav-loading';

/**
 * The frame of every page: header, menu, footer row. "Get help now" is in the header.
 * `page` is the route without language ('' for home). `client` lists the text
 * files your client components read with useT ('common' is always there).
 * `bare` drops the content column (full-width pages such as the map).
 */
export function PageShell({
  i18n,
  page,
  client = [],
  bare,
  children,
}: {
  i18n: PageI18n;
  page: string;
  client?: string[];
  bare?: boolean;
  children: ReactNode;
}) {
  const t = i18n.t('common');
  const home = page === '';
  // The first screen of these two is for acting, so the notice comes last there.
  const late = home || page === 'unsafe';
  const machine = i18n.machine && !bare && (
    <p data-noprint className={cn('text-[15px] text-ink-soft', late ? 'mt-6' : 'mb-3')}>
      {t('language.machine')}{' '}
      <a href={`/en/${page && `${page}/`}`} lang={i18n.lang} className="inline-block py-1.5 font-semibold underline underline-offset-4">
        {t('language.english')}
      </a>
    </p>
  );
  const href = (route: string) => `/${i18n.locale}/${route}/`;

  return (
    <TextProvider lang={i18n.lang} messages={i18n.messages([...new Set(['common', ...client])])}>
      <div
        lang={i18n.fallback ? i18n.lang : undefined}
        dir={i18n.fallback ? getLanguage(i18n.lang)?.direction : undefined}
        className="flex min-h-dvh flex-col pb-[env(safe-area-inset-bottom)]"
      >
        <a
          href="#main"
          data-behind-menu
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[70] focus:rounded-md focus:bg-surface focus:px-4 focus:py-3 focus:text-ink"
        >
          {t('skip')}
        </a>
        <Header
          locale={i18n.locale}
          page={page}
          machine={i18n.machine}
          backHref={parentHref(i18n.locale, page)}
          menuExtra={page !== 'unsafe' && <Install i18n={i18n} variant="menu" />}
        />
        {i18n.fallback && (
          <p data-behind-menu className="bg-accent-soft px-4 py-2 text-center text-[15px] lg:mt-[92px]">
            {t('language.notice', { name: getLanguage(i18n.locale)?.nativeName ?? i18n.locale })}
          </p>
        )}
        <main
          id="main"
          tabIndex={-1}
          data-behind-menu
          className={cn(
            'w-full flex-1 outline-none',
            !bare && 'mx-auto max-w-[1168px] px-4 pb-7 pt-3 lg:px-6 lg:pb-8',
            !bare && (i18n.fallback ? 'lg:pt-6' : 'lg:pt-[104px]'),
          )}
        >
          {!late && machine}
          {children}
          {late && machine}
        </main>
        <NavLoading retry={i18n.borrow('crime', 'retry')} />
        {!bare && (
          <footer
            data-behind-menu
            data-noprint
            className={cn(
              'mx-auto w-full max-w-[1168px] flex-col gap-2.5 px-4 pb-6 lg:flex lg:px-6 lg:pb-8',
              home ? 'flex' : 'hidden',
            )}
          >
            <p className="flex gap-2.5 px-1 text-ink-soft lg:px-0">
              <IconLock size={18} strokeWidth={1.7} className="mt-0.5 flex-none text-accent-deep" />
              <span>{t('privacy.short')}</span>
            </p>
            <div className="hidden flex-col gap-2 ps-7 lg:flex">
              <p className="flex flex-wrap gap-x-[22px] text-[15px] font-semibold">
                {FOOT.map((route) => (
                  <Link key={route} href={href(route)} prefetch={false} className="flex min-h-12 items-center">
                    {t(`nav.${route}`)}
                  </Link>
                ))}
              </p>
              <p className="text-[15px] text-ink-faint">{t('privacy.history')}</p>
            </div>
          </footer>
        )}
      </div>
    </TextProvider>
  );
}
