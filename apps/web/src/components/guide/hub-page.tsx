import { PageShell } from '@/components/layout/page-shell';
import { LinkList, pageLink } from '@/components/ui/link-list';
import type { PageI18n } from '@/i18n/server';

/** A topic page: title, intro and the cards of its pages. */
export function HubPage({
  i18n,
  page,
  title,
  intro,
  routes,
}: {
  i18n: PageI18n;
  page: string;
  title: string;
  intro: string;
  /** Page routes. Their text files must be listed in pageI18n (namespacesFor). */
  routes: string[];
}) {
  return (
    <PageShell i18n={i18n} page={page}>
      <div className="flex max-w-[700px] flex-col gap-4">
        <h1 className="title-page">{title}</h1>
        <p className="text-[17px]">{intro}</p>
        <LinkList items={routes.map((r) => pageLink(i18n, r))} />
      </div>
    </PageShell>
  );
}
