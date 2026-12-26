import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { HelplineDirectory } from '@/components/tools/helpline-directory';
import { pageI18n, pageMetadata } from '@/i18n/server';

const NS = ['helplines'];
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NS);
  const meta = i18n.t('meta');
  return pageMetadata(i18n, NS, 'helplines', {
    title: meta('pages.helplines.title'),
    description: meta('pages.helplines.description'),
  });
}

export default async function HelplinesPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const t = i18n.t('helplines');
  return (
    <PageShell i18n={i18n} page="helplines" client={NS}>
      <div className="flex max-w-[700px] flex-col gap-4 text-[17px]">
        <h1 className="title-page">{t('title')}</h1>
        <p>{t('intro')}</p>
        <p className="font-semibold">{t('emergency')}</p>
        <HelplineDirectory />
      </div>
    </PageShell>
  );
}
