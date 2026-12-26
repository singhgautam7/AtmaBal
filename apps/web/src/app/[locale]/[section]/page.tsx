import type { Metadata } from 'next';
import { GuidePage, guideNamespaces } from '@/components/guide/guide-page';
import { HubPage } from '@/components/guide/hub-page';
import { GUIDES, getGuide, namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

/** Topic pages built from their guides. Text: `hub.title` and `hub.intro`. */
const HUBS = ['photos', 'work', 'body', 'under18'];

export const dynamicParams = false;

export function generateStaticParams() {
  const single = GUIDES.filter((g) => !g.slug.includes('/')).map((g) => g.slug);
  return [...HUBS, ...single].map((section) => ({ section }));
}

type Props = { params: Promise<{ locale: string; section: string }> };

function load(locale: string, section: string) {
  const guide = getGuide(section);
  const routes = GUIDES.filter((g) => g.slug.startsWith(`${section}/`)).map((g) => g.slug);
  const namespaces = guide ? guideNamespaces(guide) : [section, ...namespacesFor(routes)];
  return { guide, routes, namespaces, i18n: pageI18n(locale, namespaces) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, section } = await params;
  const { guide, namespaces, i18n } = load(locale, section);
  const t = guide?.openTitle ? i18n.t(guide.ns) : null;
  return pageMetadata(
    i18n,
    namespaces,
    section,
    t && guide
      ? { title: t(`guides.${guide.key}.title`), description: t(`guides.${guide.key}.answer`) }
      : undefined,
  );
}

export default async function SectionPage({ params }: Props) {
  const { locale, section } = await params;
  const { guide, routes, i18n } = load(locale, section);
  if (guide) return <GuidePage i18n={i18n} guide={guide} />;
  const t = i18n.t(section);
  return <HubPage i18n={i18n} page={section} title={t('hub.title')} intro={t('hub.intro')} routes={routes} />;
}
