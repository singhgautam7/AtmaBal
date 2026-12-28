'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { outlineFor, type Outline } from '@/components/install/outline';
import { Button } from '@/components/ui/button';
import { CallButton } from '@/components/ui/call-button';
import { LinkList } from '@/components/ui/link-list';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';

interface Pending {
  link: HTMLAnchorElement;
  path: string;
  /** Whether the page is saved on her phone. Unknown until the cache answers. */
  saved?: boolean;
  slow?: boolean;
}

/** The in-site link of this event, unless the browser will handle it its own way. */
function target(e: Event): { link: HTMLAnchorElement; url: URL } | null {
  const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!link || link.target || link.hasAttribute('download')) return null;
  const url = new URL(link.href);
  return url.origin === window.location.origin ? { link, url } : null;
}

/**
 * Makes every link answer at once. Pointing at a link starts loading its page.
 * Tapping it marks the link, runs a line along the top and covers the page with
 * its outline until the new page is ready. One listener, so no link can miss it.
 */
export function NavLoading({ retry }: { retry?: string }) {
  const t = useT('common');
  const router = useRouter();
  const pathname = usePathname();
  const [to, setTo] = useState<Pending | null>(null);
  const link = to?.link;
  const path = to?.path;

  useEffect(() => {
    const warm = (e: Event) => {
      const to = target(e);
      if (to && to.url.pathname !== window.location.pathname) router.prefetch(to.url.pathname + to.url.search);
    };
    const click = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const to = target(e);
      if (!to) return;
      // A link to the page she is on also takes the cover away.
      setTo(to.url.pathname === window.location.pathname ? null : { link: to.link, path: to.url.pathname + to.url.search });
    };
    // Back and forward, including a frozen page the browser brings back.
    const done = () => setTo(null);
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('focusin', warm);
    document.addEventListener('click', click);
    window.addEventListener('pageshow', done);
    window.addEventListener('popstate', done);
    return () => {
      document.removeEventListener('pointerover', warm);
      document.removeEventListener('focusin', warm);
      document.removeEventListener('click', click);
      window.removeEventListener('pageshow', done);
      window.removeEventListener('popstate', done);
    };
  }, [router]);

  useEffect(() => setTo(null), [pathname]);

  useEffect(() => {
    if (!link || !path) return;
    link.dataset.pending = '';
    const patch = (more: Partial<Pending>) => setTo((now) => (now?.link === link ? { ...now, ...more } : now));
    window.caches
      ?.match(path.split('?')[0]!, { ignoreVary: true })
      .then((hit) => patch({ saved: Boolean(hit) }))
      .catch(() => {});
    const timer = setTimeout(() => patch({ slow: true }), 5000);
    return () => {
      clearTimeout(timer);
      delete link.dataset.pending;
    };
  }, [link, path]);

  const offline = to?.saved === false && !navigator.onLine;
  const stuck = offline || to?.slow;
  const still = t.has('slow.still') ? t('slow.still') : t('loading');
  // "I feel unsafe" opens with nothing drawn over the page when it is saved.
  const quiet = to?.saved && /^\/[^/]+\/unsafe\/$/.test(to.path);

  return (
    <div data-noprint>
      <p role="status" className="sr-only">
        {to && (offline ? `${t('offline.title')}. ${t('offline.body')}` : to.slow ? still : t('loading'))}
      </p>
      {to && (
        <span aria-hidden data-nav-loading className="nav-line fixed inset-x-0 top-0 z-[80] h-[3px] bg-accent-fill" />
      )}
      {to && !quiet && (
        // Under the header and Get help now (z-40), so both stay usable.
        <div data-nav-cover className="nav-cover fixed inset-0 z-30 overflow-y-auto bg-paper">
          {/* Starts where a page starts: the header, then the page's own space. */}
          <div className="mx-auto max-w-[1168px] px-4 pb-7 pt-[calc(75px+env(safe-area-inset-top))] lg:px-6 lg:pt-[104px]">
            {stuck ? (
              <div className="flex max-w-[700px] flex-col gap-4">
                <p aria-hidden className="title-page">
                  {offline ? t('offline.title') : still}
                </p>
                {offline && <p aria-hidden>{t('offline.body')}</p>}
                {retry && (
                  <Button className="self-start" onClick={() => window.location.assign(to.path)}>
                    {retry}
                  </Button>
                )}
                <CallButton id="emergency" />
                {offline && (
                  <LinkList
                    items={(
                      [
                        ['unsafe', 'help.now'],
                        ['helplines', 'nav.helplines'],
                        ['calm', 'nav.calm'],
                      ] as const
                    ).map(([route, key]) => ({ href: `/${to.path.split('/')[1]}/${route}/`, title: t(key) }))}
                  />
                )}
              </div>
            ) : (
              <Shape of={outlineFor(to.path)} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const Bar = ({ className }: { className: string }) => <span className={cn('block flex-none rounded-md bg-line', className)} />;
const Box = ({ className }: { className: string }) => (
  <span className={cn('block flex-none rounded-lg border border-line bg-surface', className)} />
);

/** A grey drawing of the page to come. */
function Shape({ of }: { of: Outline }) {
  const title = <Bar className="h-9 w-3/5 max-w-[340px]" />;
  return (
    <div aria-hidden data-outline={of} className="flex flex-col gap-4">
      {title}
      {of === 'guide' && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,700px)_minmax(0,1fr)] lg:items-start lg:gap-x-12">
          <div className="flex flex-col gap-4">
            <Bar className="h-5 w-4/5" />
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <Box className="h-[84px] w-[84px] lg:h-28 lg:w-28" />
                <div className="flex flex-1 flex-col gap-2">
                  <Bar className="h-5 w-3/4" />
                  <Bar className="h-4 w-1/2" />
                </div>
              </div>
            ))}
          </div>
          <Box className="hidden h-64 lg:block" />
        </div>
      )}
      {of === 'list' && (
        <div className="flex max-w-[700px] flex-col gap-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <Box key={i} className="h-[68px]" />
          ))}
        </div>
      )}
      {of === 'map' && (
        <>
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <Bar key={i} className="h-12 w-24 !rounded-pill" />
            ))}
          </div>
          <Box className="h-[60dvh]" />
        </>
      )}
      {of === 'numbers' && (
        <>
          <Bar className="h-12 w-48 !rounded-pill" />
          <Box className="h-36" />
          <Box className="h-64" />
        </>
      )}
      {of === 'form' && (
        <div className="flex max-w-[700px] flex-col gap-4">
          <Bar className="h-5 w-4/5" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex flex-col gap-2">
              <Bar className="h-4 w-32" />
              <Box className="h-14" />
            </div>
          ))}
          <Bar className="h-12 w-40 !rounded-pill" />
        </div>
      )}
    </div>
  );
}
