import type { Metadata } from 'next';
import { ArtTile } from '@/components/art/art';
import type { ArtName } from '@/components/art/pictures';
import { PageShell } from '@/components/layout/page-shell';
import { LawFold, ReviewLabel } from '@/components/tools/review-banner';
import { CallButton } from '@/components/ui/call-button';
import { LinkList, pageLink } from '@/components/ui/link-list';
import type { HelplineId } from '@/data/helplines';
import { namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };
const ROUTES = ['how-it-works', 'rights', 'complaint-letter', 'incident-log'];
const NS = ['tools', ...namespacesFor(ROUTES)];
const ART: Record<string, ArtName> = {
  breathe: 'wait-a-while',
  safe: 'phone-call',
  evidence: 'keep-proof',
  medical: 'hospital',
  note: 'notebook',
  reach: 'one-stop-centre',
  filing: 'fir',
};
const CALLS: Record<string, HelplineId> = { safe: 'emergency', reach: 'women' };
const LAW: Record<string, string[]> = { medical: ['safetyBnss', 'legalMohfw'], filing: ['safetyBnss'] };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(pageI18n(locale, NS), NS, 'first-24-hours');
}

export default async function First24Page({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const t = i18n.t('tools');
  return (
    <PageShell i18n={i18n} page="first-24-hours">
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,700px)_minmax(0,1fr)] lg:items-start lg:gap-x-12">
        <div className="flex min-w-0 flex-col gap-4">
          <h1 className="title-page">{t('first24.title')}</h1>
          <p className="text-[17px]">{t('first24.intro')}</p>
          <ReviewLabel />
          {/* Choices, not steps: no numbers. */}
          <ul role="list" className="flex flex-col">
            {t.keys('first24.steps').map((id) => {
              const at = `first24.steps.${id}`;
              const art = ART[id];
              const call = CALLS[id];
              const sources = LAW[id];
              return (
                <li key={id} className="flex flex-col gap-2.5 border-b border-line py-4 last:border-b-0">
                  <div className="flex items-center gap-3.5 lg:gap-5">
                    {art && <ArtTile name={art} size="step" />}
                    <h2 className="title-section min-w-0 flex-1">{t(`${at}.title`)}</h2>
                  </div>
                  <p>{t(`${at}.body`)}</p>
                  {call && <CallButton id={call} />}
                  {sources && <LawFold title={t('law')} text={t(`${at}.law`)} sources={sources} />}
                </li>
              );
            })}
          </ul>
        </div>
        <LinkList items={ROUTES.map((r) => pageLink(i18n, r))} />
      </div>
    </PageShell>
  );
}
