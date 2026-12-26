import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { ButtonLink } from '@/components/ui/button';
import { pageI18n, pageMetadata } from '@/i18n/server';

const NS = ['about'];
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NS);
  const meta = i18n.t('meta');
  return pageMetadata(i18n, NS, 'about', { title: meta('pages.about.title'), description: meta('pages.about.description') });
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const i18n = pageI18n(locale, NS);
  const t = i18n.t('about');
  return (
    <PageShell i18n={i18n} page="about">
      <div className="flex max-w-[700px] flex-col gap-4 text-[17px]">
        <h1 className="title-page">{t('about.title')}</h1>
        <p>{t('about.intro')}</p>
        {(['what', 'not', 'who', 'privacy', 'wrong'] as const).map((key) => (
          <section key={key} className="flex flex-col gap-1">
            <h2 className="title-section">{t(`about.${key}Title`)}</h2>
            <p>{t(`about.${key}`)}</p>
          </section>
        ))}
        <p className="flex flex-wrap gap-3">
          <ButtonLink href={`/${locale}/corrections/`}>{t('about.corrections')}</ButtonLink>
          <ButtonLink href={`/${locale}/methodology/`} variant="outline">
            {t('about.sources')}
          </ButtonLink>
        </p>
      </div>
    </PageShell>
  );
}
