import { Art, ArtTile } from '@/components/art/art';
import type { ArtName } from '@/components/art/pictures';
import type { ExtraProps } from '@/components/guide/extras';
import { Card } from '@/components/ui/card';
import { PictureSteps, readSteps } from '@/components/ui/picture-steps';
import { PlayOnce } from '@/components/ui/play-once';
import type { PageI18n } from '@/i18n/server';
import { CyclePhases } from './cycle-phases';
import { PadSize } from './pad-size';
import { ParentSwitch } from './parent-switch';

const PARENT_ART: Record<string, ArtName> = { talk: 'talk-early', pads: 'pads-in-reach', say: 'say-kindly' };
/** In the order of the cycle: period, after, between, before. */
const PHASE_ART: ArtName[] = ['hot-water-bottle', 'move-a-little', 'wait-a-while', 'rest-breathe'];
const DIALS: Record<string, ArtName> = { pad: 'dial-pad', tampon: 'dial-tampon', cup: 'dial-cup', pants: 'dial-pants' };

/** The pictures of the four cycle parts, for the client card. */
export const phaseArt = () => PHASE_ART.map((name) => <ArtTile key={name} name={name} size="note" />);

function playAgain(i18n: PageI18n) {
  const c = i18n.t('common');
  return c.has('guide.playAgain') ? c('guide.playAgain') : i18n.borrow('calm', 'player.again');
}

export function FirstPeriod({ i18n, guide }: ExtraProps) {
  const t = i18n.t('periods');
  return (
    <ParentSwitch
      label={t('first.whoAria')}
      me={{
        text: t('first.me'),
        content: (
          <section>
            <h2 className="sr-only">{t('guides.first.now.title')}</h2>
            <PictureSteps
              rows={readSteps(t, { items: 'guides.first.now.items', art: guide.art })}
              numbered
              play
              playAgain={playAgain(i18n)}
            />
          </section>
        ),
      }}
      parent={{
        text: t('first.parent'),
        content: (
          <section className="flex flex-col gap-2">
            <h2 className="title-section">{t('first.parentGuide.title')}</h2>
            <PictureSteps rows={readSteps(t, { items: 'first.parentGuide.items', art: PARENT_ART })} numbered />
          </section>
        ),
      }}
    />
  );
}

export function PhasesExample({ i18n }: ExtraProps) {
  const t = i18n.t('periods');
  return (
    <Card as="section" variant="strong" className="flex flex-col gap-3 p-4">
      <CyclePhases length={28} today={null} art={phaseArt()} />
      <p className="text-ink-soft">{t('phasesGuide.shownFor')}</p>
    </Card>
  );
}

/** One row each: what it is, how long (bold, with its dial), then the limit. Nothing folds. */
export function Products({ i18n, guide }: ExtraProps) {
  const t = i18n.t('periods');
  const at = 'guides.products.sections';
  return (
    <PlayOnce again={playAgain(i18n)}>
      <ul role="list" className="flex flex-col">
        {t.keys(at).map((k) => {
          const [what, time, ...limits] = t.keys(`${at}.${k}.items`).map((item) => t(`${at}.${k}.items.${item}`));
          const art = guide.art?.[`sections.${k}`];
          return (
            <li key={k} className="flex items-start gap-3.5 border-b border-line py-3 last:border-b-0 lg:gap-5">
              {art && <ArtTile name={art} size="step" />}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h2 className="font-sans text-[18px] font-bold leading-snug not-[:lang(en)]:leading-[1.6] lg:text-[20px]">
                  {t(`${at}.${k}.title`)}
                </h2>
                <p className="text-ink-soft">{what}</p>
                <p className="flex items-center gap-2 text-[17px] font-bold">
                  <Art name={DIALS[k]!} className="size-8 flex-none" />
                  <span className="min-w-0">{time}</span>
                </p>
                {limits.map((limit) => (
                  <p key={limit} className="text-ink-soft">
                    {limit}
                  </p>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </PlayOnce>
  );
}

export function SizeFinder() {
  return <PadSize />;
}
