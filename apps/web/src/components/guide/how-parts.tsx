'use client';

import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';

export interface HowPart {
  id: string;
  title: string;
  /** A finished <ArtTile />. */
  picture: ReactNode;
  body: ReactNode;
}

/**
 * Picture choices, one part shown at a time, the first by default. `data-how` on
 * the box says which; without it (no JavaScript) and in print all of them show.
 */
export function HowParts({ parts }: { parts: HowPart[] }) {
  const ids = parts.map((p) => p.id);
  const box = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState<string>();

  const show = () => {
    const hash = location.hash.slice(1);
    const id = ids.includes(hash) ? hash : ids[0]!;
    box.current!.dataset.how = id;
    setCurrent(id);
  };

  // The parts never change after the first draw.
  /* eslint-disable react-hooks/exhaustive-deps */
  useLayoutEffect(show, []);
  useEffect(() => {
    window.addEventListener('hashchange', show);
    window.addEventListener('popstate', show);
    return () => {
      window.removeEventListener('hashchange', show);
      window.removeEventListener('popstate', show);
    };
  }, []);
  /* eslint-enable react-hooks/exhaustive-deps */

  // No native jump: the part is already below the choices.
  const choose = (e: MouseEvent, id: string) => {
    e.preventDefault();
    if (location.hash !== `#${id}`) history.pushState({ ...history.state }, '', `#${id}`);
    show();
  };

  // The huge scroll margin keeps a link with #exam at the top of the page.
  const rules = ids
    .map(
      (id) =>
        `[data-how="${id}"] .how-part:not([data-part="${id}"]){display:none}` +
        `[data-how="${id}"] [data-choice="${id}"]{border-color:var(--ink);box-shadow:0 0 0 1.5px var(--ink)}`,
    )
    .join('');
  const css = `@media screen{[data-how] .how-part{scroll-margin-top:100vh}${rules}}`;

  return (
    <div ref={box} suppressHydrationWarning className="flex flex-col gap-4">
      {/* Runs before the parts are drawn, so the wrong one never flashes. */}
      <script
        type={typeof window === 'undefined' ? undefined : 'text/plain'}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{
          __html: `var h=location.hash.slice(1),i=${JSON.stringify(ids)};document.currentScript.parentNode.dataset.how=i.indexOf(h)<0?i[0]:h`,
        }}
      />
      <style>{css}</style>
      <ul role="list" data-noprint className="grid grid-cols-3 gap-2">
        {parts.map((p) => (
          <li key={p.id}>
            <a
              href={`#${p.id}`}
              data-choice={p.id}
              aria-current={current === p.id ? 'true' : undefined}
              onClick={(e) => choose(e, p.id)}
              className="press flex h-full flex-col items-center gap-2 rounded-lg border border-line-strong bg-surface px-0.5 py-2 text-center text-ink"
            >
              {p.picture}
              <span className="max-w-full text-[16px] font-bold leading-snug [overflow-wrap:anywhere] not-[:lang(en)]:text-[14px] lg:not-[:lang(en)]:text-[16px]">{p.title}</span>
            </a>
          </li>
        ))}
      </ul>
      {parts.map((p) => (
        <section key={p.id} id={p.id} data-part={p.id} className="how-part flex flex-col gap-3">
          {p.body}
        </section>
      ))}
    </div>
  );
}
