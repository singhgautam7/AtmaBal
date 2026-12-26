import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { SiteSearch } from '@/components/tools/site-search';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { GUIDES, getGuide, namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };

const of = (section: string) => GUIDES.filter((g) => g.slug.startsWith(`${section}/`)).map((g) => g.slug);

const GROUPS: Record<string, string[]> = {
  safety: ['unsafe', 'map', 'options', ...of('rights'), 'rights', 'first-24-hours', 'how-it-works', ...['helping', 'travel'].filter(getGuide)],
  photos: ['photos', ...of('photos')],
  work: ['work', ...of('work')],
  periods: ['periods', ...of('periods')],
  body: ['body', ...of('body')],
  calm: ['calm', ...of('calm')],
  under18: ['under18', ...of('under18')],
  tools: ['complaint-letter', 'incident-log', 'safety-plan', 'periods/check', 'periods/diary', 'periods/doctor-note', 'official', 'helplines'],
};

const NAMESPACES = ['home', 'search', ...namespacesFor(Object.values(GROUPS).flat())];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NAMESPACES);
  return pageMetadata(i18n, NAMESPACES, 'guides');
}

export default async function GuidesPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NAMESPACES);
  const t = i18n.t('home');
  return (
    <PageShell i18n={i18n} page="guides" client={['search']}>
      <h1 className="title-page mb-4">{i18n.t('meta')('pages.guides.title')}</h1>
      <div className="flex flex-col gap-4">
        <SiteSearch locale={i18n.locale} className="max-w-[700px]">
          <div className="gap-6 lg:columns-2">
            {Object.entries(GROUPS).map(([group, routes]) => (
              <section key={group} className="mb-6 flex break-inside-avoid flex-col gap-2.5">
                <h2 className="title-section">{t(`hub.${group}`)}</h2>
                <LinkList items={[...new Set(routes)].map((r) => pageLink(i18n, r))} />
              </section>
            ))}
          </div>
        </SiteSearch>
      </div>
    </PageShell>
  );
}
