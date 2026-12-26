import type { Metadata } from 'next';
import placesMeta from '@data/shared/places-meta.json';
import { PageShell } from '@/components/layout/page-shell';
import { ExternalLink } from '@/components/ui/external-link';
import { Fold } from '@/components/ui/fold';
import { SOURCES } from '@/data/facts';
import { HELPLINES } from '@/data/helplines';
import { DEFAULT_CITY, getAllCrime } from '@/data/loaders';
import type { Source } from '@/data/types-facts';
import { formatDate } from '@/i18n/dates';
import { pageI18n, pageMetadata } from '@/i18n/server';
import { COMPARE_FROM } from '@/lib/crime';

const NS = ['about'];
const OSM = 'https://www.openstreetmap.org/copyright';
/** Source ids start with their area. */
const GROUPS = ['crime', 'periods', 'body', 'safety', 'work'];
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NS);
  const meta = i18n.t('meta');
  return pageMetadata(i18n, NS, 'methodology', {
    title: meta('pages.methodology.title'),
    description: meta('pages.methodology.description'),
  });
}

function sourceGroups(): [string, Source[]][] {
  const groups = new Map<string, Source[]>([...GROUPS, 'other', 'helplines'].map((g) => [g, []]));
  for (const [id, source] of Object.entries(SOURCES)) {
    groups.get(GROUPS.find((g) => id.startsWith(g)) ?? 'other')!.push(source);
  }
  for (const h of Object.values(HELPLINES)) {
    if (h.sourceUrl) groups.get('helplines')!.push({ title: h.sourceTitle, url: h.sourceUrl, checkedOn: h.checkedOn });
  }
  return [...groups].filter(([, list]) => list.length > 0);
}

export default async function MethodologyPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const t = i18n.t('about');
  const crime = getAllCrime()[DEFAULT_CITY]!;
  const headYears = crime.heads.availableYears;
  const first = crime.years[0]!;
  const values = {
    from: headYears[0]!,
    to: headYears[headYears.length - 1]!,
    first,
    second: first + 1,
    census: crime.populationBaseYear,
  };
  const list = (path: string, extra?: Record<string, number>) => (
    <ul className="list-disc space-y-2 ps-6">
      {t.keys(path).map((key) => (
        <li key={key}>{t(`${path}.${key}`, { ...values, date: formatDate(i18n.lang, placesMeta.lastUpdated), ...extra })}</li>
      ))}
    </ul>
  );

  return (
    <PageShell i18n={i18n} page="methodology">
      <div className="flex max-w-[760px] flex-col gap-4 text-[17px]">
        <h1 className="title-page">{t('methodology.title')}</h1>
        <p>{t('methodology.intro')}</p>

        <h2 className="title-section mt-3">{t('methodology.crimeTitle')}</h2>
        {list('methodology.crime', { from: COMPARE_FROM })}

        <h2 className="title-section mt-3">{t('methodology.placesTitle')}</h2>
        {list('methodology.places')}
        <p>
          <ExternalLink href={OSM} className="inline-flex min-h-12 items-center break-all underline">
            {OSM}
          </ExternalLink>
        </p>

        <h2 className="title-section mt-3">{t('methodology.helplinesTitle')}</h2>
        <p>{t('methodology.helplines')}</p>

        <h2 className="title-section mt-3">{t('methodology.checkTitle')}</h2>
        {list('methodology.check')}

        <h2 className="title-section mt-3">{t('methodology.labelsTitle')}</h2>
        <dl>
          {t.keys('methodology.labels').map((key) => (
            <div key={key} className="border-b border-line py-2 last:border-b-0">
              <dt className="font-semibold">{t(`methodology.labels.${key}.name`)}</dt>
              <dd>{t(`methodology.labels.${key}.meaning`)}</dd>
            </div>
          ))}
        </dl>

        <h2 className="title-section mt-3">{t('methodology.sourcesTitle')}</h2>
        <p>{t('methodology.sourcesHint')}</p>
        <div className="rounded-lg border border-line bg-surface px-4">
          {sourceGroups().map(([group, sources]) => (
            <Fold key={group} title={t(`methodology.groups.${group}`)}>
              <ul>
                {sources.map((s) => (
                  <li key={s.url + s.title} className="border-b border-line py-2 last:border-b-0">
                    <ExternalLink href={s.url} className="inline-flex min-h-12 items-center break-words underline">
                      {s.title}
                    </ExternalLink>
                    <p className="text-ink-faint">{t('methodology.read', { date: formatDate(i18n.lang, s.checkedOn) })}</p>
                  </li>
                ))}
              </ul>
            </Fold>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
