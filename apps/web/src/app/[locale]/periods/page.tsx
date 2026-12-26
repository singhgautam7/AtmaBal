import type { Metadata } from 'next';
import Link from 'next/link';
import { setRequestLocale } from 'next-intl/server';
import { IconPrint } from '@/components/icons';
import { PageShell } from '@/components/layout/page-shell';
import { CycleCard } from '@/components/periods/cycle-card';
import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { namespacesFor } from '@/data/guides';
import { periodGuides } from '@/data/guides/periods';
import { pageI18n, pageMetadata } from '@/i18n/server';

const URGENT = [
  { route: 'periods/pain', key: 'pain', icon: ['M7 20V10a5 5 0 0 1 10 0v10z', 'M10 5V3h4v2M10 12v4M14 12v4'] },
  {
    route: 'periods/no-pad',
    key: 'noPad',
    icon: ['M12 3a4 4 0 0 1 4 4v10a4 4 0 0 1-8 0V7a4 4 0 0 1 4-4z', 'M8 10H5.5v4H8M16 10h2.5v4H16M12 7v10'],
  },
] as const;
const GUIDES = periodGuides.map((g) => g.slug).filter((s) => URGENT.every((u) => u.route !== s));
const PRINT = [
  { route: 'periods/diary', key: 'diary' },
  { route: 'periods/doctor-note', key: 'note' },
] as const;
const NAMESPACES = ['periods', ...namespacesFor(GUIDES)];

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NAMESPACES);
  const t = i18n.t('meta');
  return pageMetadata(i18n, NAMESPACES, 'periods', {
    title: t('pages.periods.title'),
    description: t('pages.periods.description'),
  });
}

export default async function PeriodsPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const i18n = pageI18n(locale, NAMESPACES);
  const t = i18n.t('periods');
  const href = (route: string) => `/${i18n.locale}/${route}/`;
  const list = (routes: string[]) => <LinkList items={routes.map((r) => pageLink(i18n, r))} />;

  return (
    <PageShell i18n={i18n} page="periods" client={['periods']}>
      <div className="flex flex-col gap-4">
        <h1 className="title-page">{t('hub.title')}</h1>
        <div className="grid gap-3 lg:grid-cols-3 lg:gap-4">
          {URGENT.map(({ route, key, icon }) => (
            <Link
              key={route}
              href={href(route)}
              prefetch={false}
              className="press flex min-h-[92px] items-center gap-3.5 rounded-lg bg-accent-soft px-4 py-3.5 text-ink lg:flex-col lg:items-start lg:justify-between lg:p-6"
            >
              <svg
                aria-hidden
                width="34"
                height="34"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="flex-none text-accent-deep"
              >
                {icon.map((d) => (
                  <path key={d} d={d} />
                ))}
              </svg>
              <span className="flex flex-col gap-1">
                <span className="title-section">{t(`hub.${key}.title`)}</span>
                <span className="text-ink-soft">{t(`hub.${key}.sub`)}</span>
              </span>
            </Link>
          ))}
          <Card variant="calm" className="flex flex-col gap-2">
            <h2 className="title-section">{t('hub.check.title')}</h2>
            <p className="text-ink-soft">{t('hub.check.sub')}</p>
            <ButtonLink href={href('periods/check')} className="mt-auto bg-teal">
              {t('hub.check.start')}
            </ButtonLink>
          </Card>
        </div>
        <CycleCard locale={i18n.locale} />
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[2fr_1fr] lg:items-start lg:gap-5">
          <section className="flex flex-col gap-2.5">
            <h2 className="title-section">{t('hub.goodToKnow')}</h2>
            <div className="grid max-lg:rounded-lg max-lg:border max-lg:border-line max-lg:bg-surface max-lg:[&>ul]:border-0 max-lg:[&>ul]:bg-transparent max-lg:[&>ul+ul]:pt-0 max-lg:[&>ul:first-child_li]:border-b lg:grid-cols-2 lg:gap-3">
              {list(GUIDES.slice(0, 5))}
              {list(GUIDES.slice(5))}
            </div>
          </section>
          <section className="flex flex-col gap-2.5">
            <h2 className="title-section">{t('hub.toPrint')}</h2>
            <ul className="rounded-lg border border-line bg-surface px-4 py-0.5">
              {PRINT.map(({ route, key }) => (
                <li key={route} className="border-b border-line last:border-b-0">
                  <Link
                    href={href(route)}
                    prefetch={false}
                    className="flex min-h-[60px] items-center justify-between gap-3 py-2 text-ink"
                  >
                    <span className="flex flex-col">
                      <span className="text-[17px] font-semibold leading-snug">{t(`hub.${key}.title`)}</span>
                      <span className="leading-snug text-ink-soft">{t(`hub.${key}.sub`)}</span>
                    </span>
                    <IconPrint size={20} className="flex-none text-ink-faint" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
