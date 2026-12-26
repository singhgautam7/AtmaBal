import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { OfficialSiteGuide } from '@/components/official/official-site-guide';
import { PageShell } from '@/components/layout/page-shell';
import { namespacesFor } from '@/data/guides';
import { OFFICIAL_IDS, OFFICIAL_SITES, type OfficialId } from '@/data/official';
import { pageI18n, pageMetadata } from '@/i18n/server';

export const dynamicParams = false;

export function generateStaticParams() {
  return OFFICIAL_IDS.map((site) => ({ site }));
}

type Props = { params: Promise<{ locale: string; site: string }> };

function load(locale: string, id: string) {
  const site = OFFICIAL_SITES[id as OfficialId];
  if (!site) notFound();
  const namespaces = ['official', ...namespacesFor([...site.related, 'official'])];
  return { site, namespaces, i18n: pageI18n(locale, namespaces) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, site } = await params;
  const { i18n, namespaces } = load(locale, site);
  return pageMetadata(i18n, namespaces, `official/${site}`);
}

export default async function OfficialSitePage({ params }: Props) {
  const { locale, site: id } = await params;
  setRequestLocale(locale);
  const { site, i18n } = load(locale, id);
  return (
    <PageShell i18n={i18n} page={`official/${id}`} client={['official']}>
      <OfficialSiteGuide i18n={i18n} site={site} />
    </PageShell>
  );
}
