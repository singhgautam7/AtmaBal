import { NearMe } from '@/components/help/near-me';
import { PageShell } from '@/components/layout/page-shell';
import { getCities, getPlaces } from '@/data/loaders';
import { pageI18n, pageMetadata } from '@/i18n/server';
import { medianPoint, spot, type NearCity } from '@/lib/places';

type Params = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Params) {
  const i18n = pageI18n((await params).locale, ['map']);
  const t = i18n.t('map');
  return pageMetadata(i18n, ['map'], 'map', { title: t('page.title'), description: t('page.description') });
}

/** Near me. The places themselves are fetched as static files, per filter. */
export default async function MapPage({ params }: Params) {
  const i18n = pageI18n((await params).locale, ['map']);
  const cities: NearCity[] = getCities()
    .filter((c) => c.hasHelp)
    .map(({ id, name }) => {
      const { coverage, places } = getPlaces(id);
      const police = places.filter((p) => p.type === 'police').flatMap((p) => spot(p) ?? []);
      return { id, name, coverage, center: medianPoint(police) };
    });
  return (
    <PageShell i18n={i18n} page="map" client={['map']} bare>
      <NearMe cities={cities} />
    </PageShell>
  );
}
