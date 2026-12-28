import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { IconPrint } from '@/components/icons';
import { ArtTile } from '@/components/art/art';
import { PageShell } from '@/components/layout/page-shell';
import { CycleCard } from '@/components/periods/cycle-card';
import { phaseArt } from '@/components/periods/guide-extras';
import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { PictureChoice } from '@/components/ui/picture-choice';
import { namespacesFor } from '@/data/guides';
import { periodGuides } from '@/data/guides/periods';
import { pageI18n, pageMetadata } from '@/i18n/server';

const URGENT = [
  { route: 'periods/pain', key: 'pain', art: 'hot-water-bottle' },
  { route: 'periods/no-pad', key: 'noPad', art: 'fold-cloth' },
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

  return (
    <PageShell i18n={i18n} page="periods" client={['periods']}>
      <div className="flex flex-col gap-4">
        <h1 className="title-page">{t('hub.title')}</h1>
        <ul role="list" className="grid grid-cols-2 gap-3 lg:gap-4">
          {URGENT.map(({ route, key, art }) => (
            // Picture on top on a phone, at the start on a computer.
            <li
              key={route}
              className="max-lg:[&>a]:items-stretch max-lg:[&>a]:text-start lg:[&>a]:flex-row lg:[&>a]:text-start"
            >
              <PictureChoice
                href={href(route)}
                picture={<ArtTile name={art} size="choice" className="max-lg:aspect-square max-lg:h-auto! max-lg:w-full!" />}
                title={t(`hub.${key}.title`)}
              />
            </li>
          ))}
        </ul>
        <Card variant="calm" className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-1">
            <h2 className="title-section">{t('hub.check.title')}</h2>
            <p className="text-ink-soft">{t('hub.check.sub')}</p>
          </div>
          <ButtonLink href={href('periods/check')} className="flex-none bg-teal">
            {t('hub.check.start')}
          </ButtonLink>
        </Card>
        <CycleCard locale={i18n.locale} art={phaseArt()} />
        <section className="flex flex-col gap-2.5">
          <h2 className="title-section">{t('hub.goodToKnow')}</h2>
          <LinkList
            items={GUIDES.map((r) => pageLink(i18n, r))}
            titlesOnly
            // The fifth of ten ends the first column, so it has no line under it.
            className="lg:columns-2 lg:gap-10 lg:[&>li]:break-inside-avoid lg:[&>li:nth-child(5)]:border-b-0"
          />
        </section>
        <section className="flex flex-col gap-2.5">
          <h2 className="title-section">{t('hub.toPrint')}</h2>
          <LinkList
            items={PRINT.map(({ route, key }) => ({
              href: href(route),
              title: t(`hub.${key}.title`),
              text: t(`hub.${key}.sub`),
              icon: <IconPrint size={22} />,
            }))}
          />
        </section>
      </div>
    </PageShell>
  );
}
