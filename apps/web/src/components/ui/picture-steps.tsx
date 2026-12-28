import type { ReactNode } from 'react';
import { ArtTile } from '@/components/art/art';
import type { ArtName } from '@/components/art/pictures';
import type { T } from '@/i18n/translate';
import { cn } from '@/lib/cn';
import { PlayOnce } from './play-once';

export interface StepRow {
  key: string;
  label?: string;
  text?: ReactNode;
  art?: ArtName;
  /** Call and Copy, for a step that names a helpline. */
  action?: ReactNode;
}

/** A row as read from the text files. */
export type TextRow = StepRow & { text?: string };

/** A full stop in Latin, Devanagari or Urdu script. */
const STOPS = ['.', '।', '۔'];

/** COPY.md rules 1 and 2: the text never says the label a second time. */
function trim(label: string, text: string): string | undefined {
  if (text === label) return undefined;
  const stop = STOPS.find((s) => text.startsWith(label + s));
  if (!stop) return text;
  return text.slice(label.length + stop.length).trim() || undefined;
}

/**
 * The rows of one list of text. `items` is the path of the list (`…items` or
 * `…steps`); its labels sit beside it (`…labels` or `…stepLabels`). `art` and
 * `hideText` take item keys, or a guide's own paths (`now.heat`, `sections.who.age`).
 */
export function readSteps(
  t: T,
  {
    items,
    labels = items.replace(/items$/, 'labels').replace(/steps$/, 'stepLabels'),
    art,
    hideText,
    only,
  }: {
    items: string;
    labels?: string;
    art?: Partial<Record<string, ArtName>>;
    hideText?: readonly string[];
    only?: readonly string[];
  },
): TextRow[] {
  const block = items.replace(/^guides\.[^.]+\./, '').replace(/\.(items|steps)$/, '');
  const keys = t.keys(items).filter((k) => !only || only.includes(k));
  // All or none: a list with some labels would look like two lists.
  const labelled = keys.every((k) => t.has(`${labels}.${k}`));
  return keys.map((k) => {
    const full = t(`${items}.${k}`);
    const label = labelled ? t(`${labels}.${k}`) : undefined;
    const hidden = hideText?.includes(k) || hideText?.includes(`${block}.${k}`);
    return {
      key: k,
      label,
      text: label === undefined ? full : hidden ? undefined : trim(label, full),
      art: art?.[`${block}.${k}`] ?? art?.[k],
    };
  });
}

/** Steps with a picture each. `numbered` for steps in order; `play` for a list that moves once. */
export function PictureSteps({
  rows,
  numbered,
  play,
  playAgain,
}: {
  rows: StepRow[];
  numbered?: boolean;
  play?: boolean;
  playAgain?: string;
}) {
  const List = numbered ? 'ol' : 'ul';
  const list = (
    // role: a list without bullets loses its meaning in Safari.
    <List role="list" className="flex flex-col">
      {rows.map((row, i) => {
        // The list element already says the number to a screen reader.
        const number = numbered && (
          <span
            aria-hidden
            className="flex size-6 flex-none items-center justify-center rounded-pill bg-accent-fill text-[14px] font-bold leading-none text-on-fill"
          >
            {i + 1}
          </span>
        );
        return (
          <li
            key={row.key}
            className={cn(
              'gap-3.5 border-b border-line py-3 last:border-b-0 lg:gap-5',
              row.label && row.text ? 'items-start lg:items-center' : 'items-center',
              // With buttons: under the words, or across the whole row where words are long.
              row.action ? 'grid grid-cols-[auto_minmax(0,1fr)] lg:flex lg:items-center' : 'flex',
            )}
          >
            {row.art && (
              <div className={cn('flex-none', !!row.action && 'row-span-2 self-start not-[:lang(en)]:row-span-1')}>
                <ArtTile name={row.art} size="step" />
              </div>
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1">
              {row.label ? (
                <>
                  <p className="flex items-start gap-2 text-[18px] font-bold leading-snug not-[:lang(en)]:leading-[1.6] lg:text-[20px]">
                    {number}
                    <span className="min-w-0">{row.label}</span>
                  </p>
                  {row.text && <p className="text-[16px] text-ink-soft lg:text-[17px]">{row.text}</p>}
                </>
              ) : (
                <p className="flex items-start gap-2.5 text-[17px]">
                  {number}
                  <span className="min-w-0">{row.text}</span>
                </p>
              )}
            </div>
            {row.action && (
              <div
                data-noprint
                className={cn('flex flex-col gap-2 not-[:lang(en)]:col-span-full lg:flex-none', !row.art && 'col-span-full')}
              >
                {row.action}
              </div>
            )}
          </li>
        );
      })}
    </List>
  );
  return play ? <PlayOnce again={playAgain}>{list}</PlayOnce> : list;
}
