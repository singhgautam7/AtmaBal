import type { Metadata } from 'next';
import { Icon, type IconName } from '@/components/icon';
import { PageShell } from '@/components/layout/page-shell';
import { LawFold, ReviewLabel } from '@/components/tools/review-banner';
import { SaveImageButton } from '@/components/tools/rights-card-image';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };
const ROUTES = ['rights/fir-refused', 'first-24-hours', 'options'];
const NS = ['rights', ...namespacesFor(ROUTES)];
/** Icon and sources of each card, in the order shown. */
const CARDS: Record<string, [IconName, string[]]> = {
  zeroFir: ['pin', ['safetyBnss']],
  freeCopy: ['copy', ['safetyBnss']],
  eFir: ['screen', ['safetyBnss']],
  womanOfficer: ['girl', ['safetyBnss']],
  medical: ['steth', ['safetyBnss', 'legalMohfw']],
  osc: ['home', ['legalOsc', 'legalMission']],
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
        {Object.entries(CARDS).map(([id, [icon, sources]]) => (
          <section
            key={id}
            id={id}
            className="flex scroll-mt-24 flex-col gap-2.5 break-inside-avoid rounded-lg border border-line bg-surface px-4 py-[18px]"
          >
            <div className="flex items-center gap-3">
              <span className="flex size-12 flex-none items-center justify-center rounded-[12px] bg-accent-soft text-accent-deep">
                <Icon name={icon} size={24} />
              </span>
              <h2 className="title-section min-w-0">{t(`cards.${id}.title`)}</h2>
            </div>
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
