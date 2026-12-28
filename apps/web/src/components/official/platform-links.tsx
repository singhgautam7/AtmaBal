import { Icon } from '@/components/icon';
import { IconExt } from '@/components/icons';
import { ExternalLink } from '@/components/ui/external-link';
import { Fold } from '@/components/ui/fold';
import { PLATFORM_LINKS } from '@/data/official';
import type { PageI18n } from '@/i18n/server';

export function PlatformLinks({ i18n, open }: { i18n: PageI18n; open?: boolean }) {
  const t = i18n.t('official');
  return (
    <Fold title={t('platforms.title')} icon={<Icon name="screen" size={24} />} open={open}>
      <p className="pb-2">{t('platforms.intro')}</p>
      <ul>
        {PLATFORM_LINKS.map((p) => (
          <li key={p.id} className="border-t border-line">
            <ExternalLink href={p.url} className="flex min-h-12 items-center justify-between gap-3 py-1 font-semibold text-ink">
              {t(`platforms.${p.id}`)}
              <IconExt size={17} className="flex-none text-ink-faint" />
            </ExternalLink>
          </li>
        ))}
      </ul>
    </Fold>
  );
}
