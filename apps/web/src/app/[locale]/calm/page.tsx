import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { CalmTools } from '@/components/calm/calm-tools';
import { PageShell } from '@/components/layout/page-shell';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { calmGuides } from '@/data/guides/calm';
import { namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

const ROUTES = calmGuides.map((g) => g.slug);
const NAMESPACES = ['calm', ...namespacesFor(ROUTES)];

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NAMESPACES);
  const t = i18n.t('calm');
  return pageMetadata(i18n, NAMESPACES, 'calm', { title: t('hub.title'), description: t('hub.description') });
}

export default async function CalmPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const i18n = pageI18n(locale, NAMESPACES);
  const guides = <LinkList items={ROUTES.map((r) => ({ ...pageLink(i18n, r), text: undefined }))} />;

  return (
    <PageShell i18n={i18n} page="calm" client={['calm']}>
      <CalmTools locale={i18n.locale} guides={guides} />
    </PageShell>
  );
}
