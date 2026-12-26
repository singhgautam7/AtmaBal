import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { CallButton } from '@/components/ui/call-button';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { pageI18n } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const meta = pageI18n((await params).locale).t('meta');
  return { title: meta('neutral.title'), robots: { index: false } };
}

/** Shown by the service worker for a page that is not saved on the device. */
export default async function OfflinePage({ params }: Props) {
  const i18n = pageI18n((await params).locale);
  const t = i18n.t('common');
  return (
    <PageShell i18n={i18n} page="offline">
      <div className="flex max-w-[700px] flex-col gap-4">
        <h1 className="title-page">{t('offline.title')}</h1>
        <p className="text-[17px]">{t('offline.body')}</p>
        <CallButton id="emergency" variant="emergency" />
        <LinkList items={['unsafe', 'helplines', 'periods', 'calm', 'rights'].map((r) => pageLink(i18n, r))} />
      </div>
    </PageShell>
  );
}
