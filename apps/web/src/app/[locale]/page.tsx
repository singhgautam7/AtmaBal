import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icon';
import { IconChevronRight, IconDrop, IconSearch, IconShield, IconWind } from '@/components/icons';
import { Install } from '@/components/install/install';
import { PageShell } from '@/components/layout/page-shell';
import { routeIcon } from '@/components/route-icons';
import { CallButton } from '@/components/ui/call-button';
import { pageI18n, pageMetadata } from '@/i18n/server';
import { cn } from '@/lib/cn';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, ['home']);
  const meta = i18n.t('meta');
  return pageMetadata(i18n, ['home'], '', {
    title: meta('pages.home.title'),
    description: meta('pages.home.description'),
  });
}

export default async function HomePage({ params }: Props) {
  const i18n = pageI18n((await params).locale, ['home']);
  const t = i18n.t('home');
  const c = i18n.t('common');
  const href = (route: string) => `/${i18n.locale}/${route}/`;

  const card = (route: string, key: string, icon: ReactNode, tone: string) => (
    <Link
      href={href(route)}
      prefetch={false}
      className={cn(
        'press flex min-h-[84px] items-center gap-3 rounded-lg px-3.5 py-3 text-ink lg:min-h-[100px] lg:flex-1 lg:gap-5 lg:px-6',
        tone,
      )}
    >
      {icon}
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="title-card text-[20px] lg:text-[24px]">{t(`cards.${key}.title`)}</span>
        <span className="leading-snug text-ink-soft">{t(`cards.${key}.text`)}</span>
      </span>
      <IconChevronRight className="hidden flex-none lg:block" />
    </Link>
  );

  const links = [
    ['helping', c('nav.helping')],
    ['travel', c('nav.travel')],
    ['map', t('links.map')],
    ['work', c('nav.work')],
    ['under18', c('nav.under18')],
    ['crime', c('nav.crime')],
  ] as const;

  return (
    <PageShell i18n={i18n} page="">
      <div className="flex flex-col gap-3 lg:gap-[18px]">
        <h1 className="title-page mb-0.5">{t('title')}</h1>

        <div className="flex flex-col gap-3 lg:grid lg:grid-cols-2 lg:gap-4">
          <section className="flex flex-col justify-between gap-3.5 rounded-lg bg-emergency px-4 pb-4 pt-[18px] text-on-emergency lg:gap-5 lg:px-[30px] lg:pb-[26px] lg:pt-7">
            <Link
              href={href('unsafe')}
              prefetch={false}
              className="flex items-start justify-between gap-3 text-on-emergency"
            >
              <span className="flex flex-col gap-1">
                <span className="title-card lg:text-[36px]">{t('unsafe.title')}</span>
                <span className="leading-snug lg:text-[18px]">{t('unsafe.text')}</span>
              </span>
              <IconChevronRight size={24} strokeWidth={2} className="mt-1 flex-none" />
            </Link>
            <CallButton id="emergency" variant="hero" />
          </section>

          <div className="flex flex-col gap-3">
            {card('options', 'options', <IconShield size={30} className="flex-none text-accent-deep" />, 'bg-accent-soft')}
            {card('periods', 'periods', <IconDrop size={30} className="flex-none text-accent-deep" />, 'bg-accent-soft')}
            {card('calm', 'calm', <IconWind size={30} className="flex-none text-teal" />, 'bg-teal-soft')}
          </div>
        </div>

        {/* A link, not a form: a typed search must never end up in the address. */}
        <Link
          href={href('search')}
          prefetch={false}
          className="mt-3 flex min-h-[52px] items-center gap-2.5 rounded-pill border-[1.5px] border-line-control bg-surface px-4 text-ink-faint lg:hidden"
        >
          <IconSearch size={20} strokeWidth={1.8} />
          {c('header.searchAll')}
        </Link>

        <nav
          aria-label={c('header.more')}
          className="rounded-lg border border-line bg-surface px-4 py-1 lg:grid lg:grid-cols-3 lg:gap-3 lg:border-0 lg:bg-transparent lg:p-0"
        >
          {links.map(([route, label]) => (
            <Link
              key={route}
              href={href(route)}
              prefetch={false}
              className="flex min-h-14 items-center justify-between gap-3 border-b border-line text-[17px] font-medium text-ink last:border-b-0 lg:rounded-md lg:border lg:border-line-strong lg:bg-surface lg:px-[18px] lg:last:border-b"
            >
              <Icon name={routeIcon(route)} size={20} className="flex-none text-accent-deep" />
              <span className="min-w-0 flex-1">{label}</span>
              <IconChevronRight size={18} strokeWidth={2} className="flex-none text-ink-faint" />
            </Link>
          ))}
        </nav>
        <Install i18n={i18n} variant="home" />
      </div>
    </PageShell>
  );
}
