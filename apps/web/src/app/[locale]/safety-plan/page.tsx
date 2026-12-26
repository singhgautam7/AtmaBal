import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { SafetyChecklist } from '@/components/tools/safety-checklist';
import { ReviewLabel } from '@/components/tools/review-banner';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };
const NS = ['tools'];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(pageI18n(locale, NS), NS, 'safety-plan');
}

export default async function SafetyPlanPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const t = i18n.t('tools');
  return (
    <PageShell i18n={i18n} page="safety-plan" client={['tools']}>
      <div className="flex flex-col gap-4">
        <div data-noprint className="flex max-w-[700px] flex-col gap-3">
          <h1 className="title-page">{t('safety.title')}</h1>
          <p className="text-[17px]">{t('safety.intro')}</p>
          <ReviewLabel />
        </div>
        <SafetyChecklist />
      </div>
    </PageShell>
  );
}
