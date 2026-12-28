'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IconSearch } from '@/components/icons';
import { routeIcon } from '@/components/route-icons';
import { LinkList } from '@/components/ui/link-list';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { search, type SearchEntry } from '@/lib/search';

/**
 * What she types stays in this component: not in the address, not stored, not
 * sent. `children` show until there are results. The index loads on first use.
 */
export function SiteSearch({
  locale,
  focus,
  className,
  icons,
  note,
  children,
}: {
  locale: string;
  /** Finished icons by name, from searchIcons(). */
  icons: Record<string, ReactNode>;
  /** Shows under the results. */
  note?: ReactNode;
  /** Ready to type as soon as the page opens. */
  focus?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const t = useT('search');
  const [query, setQuery] = useState('');
  const [index, setIndex] = useState<SearchEntry[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [wanted, setWanted] = useState(Boolean(focus));
  const box = useRef<HTMLInputElement>(null);

  // Words typed before the page was ready still count.
  useEffect(() => {
    if (focus) box.current?.focus();
    if (!box.current?.value) return;
    setWanted(true);
    setQuery(box.current.value);
  }, [focus]);

  useEffect(() => {
    if (!wanted) return;
    fetch(`/search-index/${locale}.json`)
      .then((res) => (res.ok ? (res.json() as Promise<SearchEntry[]>) : Promise.reject(res.status)))
      .then(setIndex)
      .catch(() => setFailed(true));
  }, [locale, wanted]);

  const asked = query.trim() !== '';
  const results = index && asked ? search(index, query) : [];
  const empty = failed || (asked && index && results.length === 0);

  return (
    <>
      <label className={cn('relative block', className)}>
        <span className="sr-only">{t('label')}</span>
        <IconSearch size={20} strokeWidth={1.8} className="pointer-events-none absolute start-4 top-[18px] text-ink-faint" />
        <input
          ref={box}
          id="site-search"
          type="search"
          value={query}
          onFocus={() => setWanted(true)}
          onChange={(e) => {
            setWanted(true);
            setQuery(e.target.value);
          }}
          // The guides page has no heading for the box, so it names itself there.
          placeholder={focus ? t('placeholder') : t('label')}
          autoComplete="off"
          enterKeyHint="search"
          className="min-h-14 w-full rounded-pill border border-line-control bg-surface pe-5 ps-12 text-[17px] text-ink"
        />
      </label>
      <p role="status" className="text-ink-soft empty:hidden">
        {failed
          ? t('failed')
          : !asked
            ? ''
            : !index
              ? t('loading')
              : results.length
                ? t('results', { count: results.length })
                : t('nothing')}
      </p>
      {results.length > 0 && (
        <LinkList
          className="rise"
          items={results.map((e) => ({
            href: `/${locale}/${e.route}/`,
            title: e.title,
            text: e.text,
            icon: icons[routeIcon(e.route)],
          }))}
        />
      )}
      {note}
      {(!asked || empty) && children}
    </>
  );
}
