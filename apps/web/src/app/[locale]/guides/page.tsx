import type { Metadata } from 'next';
import { ArtTile } from '@/components/art/art';
import { TopicTiles } from '@/components/guide/topic-tiles';
import { PageShell } from '@/components/layout/page-shell';
import { searchIcons } from '@/components/tools/search-icons';
import { SiteSearch } from '@/components/tools/site-search';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { GUIDES, getGuide, namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };

const of = (section: string) => GUIDES.filter((g) => g.slug.startsWith(`${section}/`)).map((g) => g.slug);

type Group = 'safety' | 'photos' | 'work' | 'periods' | 'body' | 'calm' | 'under18' | 'tools';

const GROUPS: Record<Group, string[]> = {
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
        <SiteSearch locale={i18n.locale} icons={searchIcons()}>
          <TopicTiles
            topics={(Object.entries(GROUPS) as [Group, string[]][]).map(([group, routes]) => ({
              id: group,
              title: t(`hub.${group}`),
              art: <ArtTile name={`topic-${group}`} size="choice" />,
              list: (
                <LinkList
                  className="lg:grid lg:grid-cols-2 lg:gap-x-8"
                  items={[...new Set(routes)].map((r) => pageLink(i18n, r))}
                />
              ),
            }))}
          />
        </SiteSearch>
      </div>
    </PageShell>
  );
}
