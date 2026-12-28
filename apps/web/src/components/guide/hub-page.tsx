import { ArtTile } from '@/components/art/art';
import type { ArtName } from '@/components/art/pictures';
import { PageShell } from '@/components/layout/page-shell';
import { pageLink } from '@/components/ui/link-list';
import { PictureChoice } from '@/components/ui/picture-choice';
import type { PageI18n } from '@/i18n/server';

const ART: Partial<Record<string, ArtName>> = {
  'body/hpv': 'vaccine-day',
  'body/abortion': 'hospital',
  'body/low-cost-pads': 'chemist',
  'body/see-doctor': 'health-worker',
  'work/harassment': 'work-group',
  'work/period-leave': 'note-the-date',
};

/** A topic page: title, intro and a picture choice for each of its pages. */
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
      <div className="flex flex-col gap-4">
        <h1 className="title-page">{title}</h1>
        <p className="text-[17px]">{intro}</p>
        <ul className="grid gap-2 lg:grid-cols-2">
          {routes.map((route) => {
            const { href, title: name, text } = pageLink(i18n, route);
            const art = ART[route];
            return (
              <li key={route}>
                <PictureChoice row href={href} title={name} text={text} picture={art && <ArtTile name={art} size="choice" />} />
              </li>
            );
          })}
        </ul>
      </div>
    </PageShell>
  );
}
