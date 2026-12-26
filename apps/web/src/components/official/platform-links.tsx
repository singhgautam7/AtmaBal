import { Card } from '@/components/ui/card';
import { ExternalLink } from '@/components/ui/external-link';
import { PLATFORM_LINKS } from '@/data/official';
import type { PageI18n } from '@/i18n/server';

export function PlatformLinks({ i18n }: { i18n: PageI18n }) {
  const t = i18n.t('official');
  return (
    <Card as="section" variant="strong" className="flex flex-col gap-2">
      <h2 className="title-section">{t('platforms.title')}</h2>
      <p>{t('platforms.intro')}</p>
      <ul className="flex flex-col">
        {PLATFORM_LINKS.map((p) => (
          <li key={p.id}>
            <ExternalLink href={p.url} className="flex min-h-12 items-center font-semibold underline underline-offset-4">
              {t(`platforms.${p.id}`)}
            </ExternalLink>
          </li>
        ))}
      </ul>
    </Card>
  );
}
