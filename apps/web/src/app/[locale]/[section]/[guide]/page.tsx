import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { GuidePage, guideNamespaces } from '@/components/guide/guide-page';
import { GUIDES, getGuide } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.filter((g) => g.slug.includes('/')).map((g) => {
    const [section, guide] = g.slug.split('/') as [string, string];
    return { section, guide };
  });
}

type Props = { params: Promise<{ locale: string; section: string; guide: string }> };

async function load(params: Props['params']) {
  const { locale, section, guide: name } = await params;
  const guide = getGuide(`${section}/${name}`);
  if (!guide) notFound();
  const namespaces = guideNamespaces(guide);
  return { guide, namespaces, i18n: pageI18n(locale, namespaces) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { guide, namespaces, i18n } = await load(params);
  const t = i18n.t(guide.ns);
  return pageMetadata(
    i18n,
    namespaces,
    guide.slug,
    guide.openTitle
      ? { title: t(`guides.${guide.key}.title`), description: t(`guides.${guide.key}.answer`) }
      : undefined,
  );
}

export default async function TwoPartGuidePage({ params }: Props) {
  const { guide, i18n } = await load(params);
  return <GuidePage i18n={i18n} guide={guide} />;
}
