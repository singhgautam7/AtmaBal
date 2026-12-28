import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { ArtTile } from '@/components/art/art';
import type { ArtName } from '@/components/art/pictures';
import { PageShell } from '@/components/layout/page-shell';
import { BackLink } from '@/components/periods/back-link';
import { SelfCheckSteps } from '@/components/periods/self-check-steps';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

const LINKS = ['periods/diary', 'periods/doctor-note', 'periods/pain', 'periods/irregular'];
const NAMESPACES = ['periods', ...namespacesFor(LINKS)];
/** One picture for each question of the check, then one for each result. */
const ART: Record<string, ArtName> = {
  now: 'phone-call',
  pregnant: 'two-chairs',
  fever: 'tampon',
  flow: 'change-pad',
  length: 'note-the-date',
  pain: 'hot-water-bottle',
  gap: 'look-at-gaps',
  between: 'topic-periods',
  care: 'hospital',
  doctor: 'show-diary',
  common: 'note-the-date',
};

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NAMESPACES);
  const t = i18n.t('meta');
  return pageMetadata(i18n, NAMESPACES, 'periods/check', {
    title: t('pages.periods/check.title'),
    description: t('pages.periods/check.description'),
  });
}

export default async function PeriodCheckPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const i18n = pageI18n(locale, NAMESPACES);
  const t = i18n.t('periods');

  return (
    <PageShell i18n={i18n} page="periods/check" client={['periods']}>
      <div className="flex max-w-[700px] flex-col gap-4">
        <BackLink i18n={i18n} />
        <h1 className="title-guide">{t('check.title')}</h1>
        <SelfCheckSteps
          locale={i18n.locale}
          links={<LinkList items={LINKS.map((r) => pageLink(i18n, r))} />}
          art={Object.fromEntries(
            Object.entries(ART).map(([key, name]) => [key, <ArtTile key={key} name={name} size="step" />]),
          )}
        />
      </div>
    </PageShell>
  );
}
