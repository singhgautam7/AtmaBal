import { ArtTile } from '@/components/art/art';
import { NoteCard } from '@/components/ui/note-card';
import { PlayOnce } from '@/components/ui/play-once';
import { cn } from '@/lib/cn';
import { Actions } from './actions';
import type { ExtraProps } from './extras';
import { SayLarge } from './say-large';

/** The words inside the quote marks, marks included. Undefined when there are none. */
export const quoteOf = (sentence: string): string | undefined => /[“«„"].+[”»“"]/.exec(sentence)?.[0];

/** The sentence to say at the station. */
export function SayCard({ i18n, guide }: ExtraProps) {
  const t = i18n.t(guide.ns);
  const c = i18n.t('common');
  const now = `guides.${guide.key}.now`;
  const full = t(`${now}.items.say`);
  const quote = quoteOf(full) ?? full;
  // Without the heading, "Say:" has to stay in the sentence.
  const titled = t.has(`${now}.labels.say`);
  return (
    <section className="flex flex-col items-start gap-2 rounded-lg bg-teal-soft p-4">
      {titled && <h2 className="font-sans text-[17px] font-bold">{t(`${now}.labels.say`)}</h2>}
      <p className="font-display text-[25px] leading-snug not-[:lang(en)]:leading-[1.6] lg:text-[30px]">
        {titled ? quote : full}
      </p>
      <SayLarge
        quote={quote}
        label={t.has(`${now}.large`) ? t(`${now}.large`) : undefined}
        closeLabel={c.has('close') ? c('close') : c('guide.back')}
      />
    </section>
  );
}

/** "If they refuse": the station, then the Superintendent, then a Magistrate. */
export function RefusedPath({ i18n, guide }: ExtraProps) {
  const t = i18n.t(guide.ns);
  const base = `guides.${guide.key}`;
  const at = `${base}.sections.refused`;
  const label = (k: string) => (t.has(`${at}.labels.${k}`) ? t(`${at}.labels.${k}`) : undefined);
  const stops = [
    { art: guide.art?.['path.station'], label: t(`${base}.now.title`), text: undefined },
    ...['sp', 'magistrate'].map((k) => ({
      art: guide.art?.[`path.${k}`],
      label: label(k),
      text: t(`${at}.items.${k}`),
    })),
  ];
  const actions = guide.actions?.['section:refused'];
  const c = i18n.t('common');
  const playAgain = c.has('guide.playAgain') ? c('guide.playAgain') : i18n.borrow('calm', 'player.again');
  const order = ['', 'stop2', 'stop3'];
  return (
    <section className="flex flex-col gap-3">
      <h2 className="title-section">{t(`${at}.title`)}</h2>
      <PlayOnce again={playAgain}>
      <ol role="list" className="flex flex-col">
        {stops.map((s, i) => (
          <li key={i} className="relative flex items-start gap-3.5 pb-4 last:pb-0">
            {i < stops.length - 1 && (
              <span
                aria-hidden
                className={cn(
                  'join absolute bottom-0 start-[34.5px] top-[72px] w-[3px] bg-accent-fill lg:start-[46.5px] lg:top-24',
                  i === 1 && 'join2',
                )}
              />
            )}
            {s.art && <ArtTile name={s.art} size="path" className={cn('stop', order[i])} />}
            <div className="flex min-w-0 flex-1 flex-col gap-1 self-center">
              {s.label && <p className="text-[18px] font-bold leading-snug">{s.label}</p>}
              {s.text && <p className="text-ink-soft">{s.text}</p>}
            </div>
          </li>
        ))}
      </ol>
      </PlayOnce>
      <Actions i18n={i18n} list={actions?.filter((a) => a.kind !== 'call')} />
      <NoteCard
        title={label('help')}
        art={guide.art?.['path.help']}
        actions={<Actions i18n={i18n} list={actions?.filter((a) => a.kind === 'call')} />}
      >
        <p>{t(`${at}.items.help`)}</p>
      </NoteCard>
    </section>
  );
}
