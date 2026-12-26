import type { ExtraProps } from '@/components/guide/extras';
import { List } from '@/components/guide/list';
import { Card } from '@/components/ui/card';
import type { T } from '@/i18n/translate';
import { CyclePhases } from './cycle-phases';
import { PadSize } from './pad-size';
import { ParentSwitch } from './parent-switch';

function Box({ t, path }: { t: T; path: string }) {
  return (
    <Card as="section" variant="warm" className="flex flex-col gap-3">
      <h2 className="title-section">{t(`${path}.title`)}</h2>
      <List t={t} path={`${path}.items`} numbered />
    </Card>
  );
}

export function FirstPeriod({ i18n }: ExtraProps) {
  const t = i18n.t('periods');
  return (
    <ParentSwitch
      label={t('first.whoAria')}
      me={{ text: t('first.me'), content: <Box t={t} path="guides.first.now" /> }}
      parent={{ text: t('first.parent'), content: <Box t={t} path="first.parentGuide" /> }}
    />
  );
}

export function PhasesExample({ i18n }: ExtraProps) {
  const t = i18n.t('periods');
  return (
    <Card as="section" variant="strong" className="flex flex-col gap-3">
      <div className="grid gap-5 lg:grid-cols-2 lg:gap-6">
        <CyclePhases length={28} today={null} />
      </div>
      <p className="text-ink-soft">{t('phasesGuide.shownFor')}</p>
    </Card>
  );
}

const PRODUCT_ICONS: Record<string, string> = {
  pad: 'M12 3a4 4 0 0 1 4 4v10a4 4 0 0 1-8 0V7a4 4 0 0 1 4-4zM8 10H5.5v4H8M16 10h2.5v4H16M12 7v10',
  tampon: 'M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM12 14c0 3-2 3-2 5s2 2 2 2',
  cup: 'M6 5h12c0 6-2 10-6 10S6 11 6 5zM12 15v5',
  pants: 'M4 7h16l-1 5c-3 0-5 2-5.5 5h-3C10 14 8 12 5 12z',
};

/** What it is, how often to change it (bold), and one more line. */
export function Products({ i18n }: ExtraProps) {
  const t = i18n.t('periods');
  const at = 'guides.products.sections';
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {t.keys(at).map((k) => (
        <Card key={k} as="section" variant="strong" className="flex gap-3.5 p-4">
          <svg
            aria-hidden
            width="34"
            height="34"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="flex-none text-accent-deep"
          >
            <path d={PRODUCT_ICONS[k]} />
          </svg>
          <div className="flex flex-col gap-1">
            <h2 className="title-section">{t(`${at}.${k}.title`)}</h2>
            {t.keys(`${at}.${k}.items`).map((item, i) => (
              <p key={item} className={['text-ink-soft', 'mt-1 text-[17px] font-bold'][i]}>
                {t(`${at}.${k}.items.${item}`)}
              </p>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
}

export function SizeFinder() {
  return <PadSize />;
}
