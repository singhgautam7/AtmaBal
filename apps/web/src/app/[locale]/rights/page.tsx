import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { LawFold, ReviewLabel } from '@/components/tools/review-banner';
import { SaveImageButton } from '@/components/tools/rights-card-image';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };
const ROUTES = ['rights/fir-refused', 'first-24-hours', 'options'];
const NS = ['rights', ...namespacesFor(ROUTES)];
/** Sources of each card, in the order shown. */
const CARDS: Record<string, string[]> = {
  zeroFir: ['safetyBnss'],
  freeCopy: ['safetyBnss'],
  eFir: ['safetyBnss'],
  womanOfficer: ['safetyBnss'],
  medical: ['safetyBnss', 'legalMohfw'],
  osc: ['legalOsc', 'legalMission'],
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(pageI18n(locale, NS), NS, 'rights');
}

export default async function RightsPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const t = i18n.t('rights');
  return (
    <PageShell i18n={i18n} page="rights">
      <div className="mx-auto flex max-w-[700px] flex-col gap-4">
        <h1 className="title-page">{t('title')}</h1>
        <p className="text-[17px]">{t('intro')}</p>
        <ReviewLabel />
        {Object.entries(CARDS).map(([id, sources]) => (
          <section
            key={id}
            id={id}
            className="flex scroll-mt-24 flex-col gap-2.5 break-inside-avoid rounded-lg border border-line bg-surface px-4 py-[18px]"
          >
            <p className="text-[15px] font-semibold text-accent-deep">{t(`cards.${id}.tag`)}</p>
            <h2 className="title-section">{t(`cards.${id}.title`)}</h2>
            <p>{t(`cards.${id}.body`)}</p>
            <SaveImageButton title={t(`cards.${id}.title`)} answer={t(`cards.${id}.body`)} list={[]} />
            <LawFold title={t('law')} text={t(`cards.${id}.law`)} sources={sources} />
          </section>
        ))}
        <LinkList items={ROUTES.map((r) => pageLink(i18n, r))} />
      </div>
    </PageShell>
  );
}
