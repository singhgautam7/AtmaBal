import type { Metadata } from 'next';
import { CrimeGate } from '@/components/dashboard/crime-gate';
import { PageShell } from '@/components/layout/page-shell';
import { DEFAULT_CITY, getAllCrime, getCities, getJustice } from '@/data/loaders';
import { pageI18n, pageMetadata } from '@/i18n/server';

const NS = ['crime'];
type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NS);
  const meta = i18n.t('meta');
  return pageMetadata(i18n, NS, 'crime', { title: meta('pages.crime.title'), description: meta('pages.crime.description') });
}

export default async function CrimePage({ params }: Props) {
  const { locale } = await params;
  const all = getAllCrime();
  const cities = getCities()
    .filter((c) => all[c.id])
    .map(({ id, name }) => ({ id, name }));
  return (
    <PageShell i18n={pageI18n(locale, NS)} page="crime" client={NS}>
      <CrimeGate locale={locale} cities={cities} initial={{ crime: all[DEFAULT_CITY]!, justice: getJustice() }} />
    </PageShell>
  );
}
