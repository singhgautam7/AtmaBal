import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { PlatformLinks } from '@/components/official/platform-links';
import { PageShell } from '@/components/layout/page-shell';
import { LinkList } from '@/components/ui/link-list';
import { OFFICIAL_IDS } from '@/data/official';
import { pageI18n, pageMetadata } from '@/i18n/server';

const NAMESPACES = ['official'];

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(pageI18n((await params).locale, NAMESPACES), NAMESPACES, 'official');
}

export default async function OfficialPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const i18n = pageI18n(locale, NAMESPACES);
  const t = i18n.t('official');
  const c = i18n.t('common');

  return (
    <PageShell i18n={i18n} page="official">
      <div className="mx-auto flex w-full max-w-[700px] flex-col gap-5">
        <h1 className="title-page">{t('hub.title')}</h1>
        <p className="text-[19px]">{t('hub.intro')}</p>
        <LinkList
          items={OFFICIAL_IDS.map((id) => ({
            href: `/${i18n.locale}/official/${id}/`,
            title: c(`guide.official.${id}`),
            text: t(`sites.${id}.card`),
          }))}
        />
        <PlatformLinks i18n={i18n} />
      </div>
    </PageShell>
  );
}
