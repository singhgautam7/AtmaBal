import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { OptionsForm } from '@/components/options/options-form';
import { pageLink } from '@/components/ui/link-list';
import { namespacesFor } from '@/data/guides';
import { ROUTES } from '@/data/options';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };
const NS = ['options', ...namespacesFor(ROUTES)];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(pageI18n(locale, NS), NS, 'options');
}

export default async function OptionsPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const links = Object.fromEntries(ROUTES.map((r) => [r, pageLink(i18n, r)]));
  return (
    <PageShell i18n={i18n} page="options" client={['options']}>
      <OptionsForm locale={i18n.locale} links={links} />
    </PageShell>
  );
}
