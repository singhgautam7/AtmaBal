'use client';

import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export interface Topic {
  id: string;
  title: string;
  /** A finished <ArtTile />. */
  art: ReactNode;
  /** The finished list of its pages. */
  list: ReactNode;
}

// In memory only, so back from a guide finds her topic open. Not in the address or
// history: a topic name can be sensitive.
let last: string | null = null;

// Without JavaScript the tiles become plain headings and every list is open. CSS in
// <noscript> does it before the first paint, on any browser, so nothing jumps.
const NO_JS = `
[data-topics]{display:flex;flex-direction:column}
[data-topics] [data-panel]{display:block}
[data-topics] [data-art]{display:none}
[data-topics] button{align-items:flex-start;border:0;background:none;padding:0;pointer-events:none}
`;

/** Picture tiles that open one list at a time, under their own row. */
export function TopicTiles({ topics }: { topics: Topic[] }) {
  const [open, setOpen] = useState(last);

  return (
    // `dense` lets the tiles after an open list move up to finish its row.
    <div data-topics className="grid grid-flow-row-dense grid-cols-2 gap-2.5 lg:grid-cols-4">
      <noscript>
        <style>{NO_JS}</style>
      </noscript>
      {topics.map(({ id, title, art, list }) => (
        <div key={id} className="contents">
          <h2 className="flex min-w-0">
            <button
              type="button"
              aria-expanded={open === id}
              aria-controls={`topic-${id}`}
              onClick={() => {
                last = open === id ? null : id;
                setOpen(last);
              }}
              className="press flex w-full flex-col items-center gap-2 rounded-lg border border-line-strong bg-surface p-3 text-center font-sans text-[17px] font-bold leading-snug text-ink [overflow-wrap:anywhere] aria-expanded:outline-[2.5px] aria-expanded:outline-ink"
            >
              <span data-art>{art}</span>
              {title}
            </button>
          </h2>
          <div id={`topic-${id}`} data-panel className={cn('col-span-full min-w-0', open !== id && 'hidden')}>
            {list}
          </div>
        </div>
      ))}
    </div>
  );
}
