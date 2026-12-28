import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { searchIcons } from '@/components/tools/search-icons';
import { SiteSearch } from '@/components/tools/site-search';
import { CallButton } from '@/components/ui/call-button';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

const MAIN = ['unsafe', 'options', 'guides', 'helplines'];
const NS = ['search', ...namespacesFor(MAIN)];
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return pageMetadata(pageI18n((await params).locale, NS), NS, 'search');
}

export default async function SearchPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const t = i18n.t('search');
  return (
    <PageShell i18n={i18n} page="search" client={['search']}>
      <div className="flex flex-col gap-4 text-[17px]">
        <h1 className="title-page">{t('title')}</h1>
        {/* The index is in the page's real language, which may be English. */}
        <SiteSearch
          locale={i18n.locale}
          focus
          icons={searchIcons()}
          note={<p className="text-[15px] text-ink-faint">{t('intro')}</p>}
        >
          <h2 className="title-section">{t('main')}</h2>
          <LinkList items={MAIN.map((route) => pageLink(i18n, route))} />
          <CallButton id="emergency" variant="row" />
          <CallButton id="women" variant="row" />
        </SiteSearch>
      </div>
    </PageShell>
  );
}
