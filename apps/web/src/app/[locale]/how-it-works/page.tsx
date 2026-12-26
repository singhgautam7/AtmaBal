import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { LawFold, ReviewLabel } from '@/components/tools/review-banner';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };
const ROUTES = ['rights', 'complaint-letter', 'options'];
const NS = ['tools', ...namespacesFor(ROUTES)];
/** Sources of each walk-through, in the order shown. */
const PARTS: Record<string, string[]> = {
  fir: ['safetyBnss'],
  exam: ['safetyBnss', 'legalMohfw'],
  osc: ['legalOsc', 'legalMission', 'legalLsa'],
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(pageI18n(locale, NS), NS, 'how-it-works');
}

export default async function HowItWorksPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const t = i18n.t('tools');
  return (
    <PageShell i18n={i18n} page="how-it-works">
      <div className="mx-auto flex max-w-[700px] flex-col gap-4">
        <h1 className="title-page">{t('how.title')}</h1>
        <p className="text-[17px]">{t('how.intro')}</p>
        <ReviewLabel />
        {Object.entries(PARTS).map(([id, sources]) => (
          <section
            key={id}
            id={id}
            className="flex scroll-mt-24 flex-col gap-2.5 rounded-lg border border-line bg-surface px-4 py-[18px]"
          >
            <h2 className="title-section">{t(`how.${id}.title`)}</h2>
            <p>{t(`how.${id}.body`)}</p>
            <ol className="flex list-decimal flex-col gap-2 ps-6">
              {t.keys(`how.${id}.steps`).map((k) => (
                <li key={k}>{t(`how.${id}.steps.${k}`)}</li>
              ))}
            </ol>
            <p className="rounded-md bg-accent-soft px-3.5 py-2.5">{t(`how.${id}.note`)}</p>
            <LawFold title={t('law')} text={t(`how.${id}.law`)} sources={sources} />
          </section>
        ))}
        <LinkList items={ROUTES.map((r) => pageLink(i18n, r))} />
      </div>
    </PageShell>
  );
}
