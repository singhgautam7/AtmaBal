import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { buttonClass } from '@/components/ui/button';
import { pageI18n, pageMetadata } from '@/i18n/server';

const EMAIL = 'singhgautam.dev@gmail.com';
const NS = ['about'];
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(pageI18n((await params).locale, NS), NS, 'corrections');
}

export default async function CorrectionsPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const t = i18n.t('about');
  return (
    <PageShell i18n={i18n} page="corrections">
      <div className="flex max-w-[700px] flex-col items-start gap-4 text-[17px]">
        <h1 className="title-page">{t('corrections.title')}</h1>
        <p>{t('corrections.intro')}</p>
        <p>{t('corrections.how')}</p>
        <p>{t('corrections.safety')}</p>
        <a href={`mailto:${EMAIL}?subject=${encodeURIComponent(t('corrections.subject'))}`} className={buttonClass()}>
          {t('corrections.email')}
        </a>
        <p className="break-all">{t('corrections.address', { email: EMAIL })}</p>
      </div>
    </PageShell>
  );
}
