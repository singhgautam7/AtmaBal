import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { ArtTile } from '@/components/art/art';
import { PlatformLinks } from '@/components/official/platform-links';
import { PageShell } from '@/components/layout/page-shell';
import { PictureChoice } from '@/components/ui/picture-choice';
import { OFFICIAL_IDS, OFFICIAL_SITES } from '@/data/official';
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
  const card = 'rounded-lg border border-line-strong bg-surface px-4';

  return (
    <PageShell i18n={i18n} page="official">
      <div className="flex flex-col gap-4">
        <h1 className="title-page">{t('hub.title')}</h1>
        <p className="text-[19px]">{t('hub.intro')}</p>
        <ul role="list" className="grid gap-3 lg:grid-cols-2">
          {OFFICIAL_IDS.map((id) => (
            <li key={id}>
              <PictureChoice
                row
                href={`/${i18n.locale}/official/${id}/`}
                picture={<ArtTile name={OFFICIAL_SITES[id].art} size="choice" />}
                title={c(`guide.official.${id}`)}
                text={t(`sites.${id}.card`)}
              />
            </li>
          ))}
        </ul>
        {/* Closed on a phone, open on a computer. Two copies, so it needs no JavaScript. */}
        <div className={`${card} lg:hidden`}>
          <PlatformLinks i18n={i18n} />
        </div>
        <div className={`${card} max-lg:hidden`}>
          <PlatformLinks i18n={i18n} open />
        </div>
      </div>
    </PageShell>
  );
}
