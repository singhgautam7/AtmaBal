'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useT } from '@/i18n/client';

/** The page a plain click on this event's link would open inside the site, or null. */
function target(e: Event): { link: HTMLAnchorElement; path: string } | null {
  const link = (e.target as Element | null)?.closest?.('a[href]') as HTMLAnchorElement | null;
  if (!link || link.target || link.hasAttribute('download')) return null;
  const url = new URL(link.href);
  if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return null;
  return { link, path: url.pathname + url.search };
}

/**
 * Makes every link answer at once. Pointing at a link starts loading its page.
 * Tapping it marks the link, runs a line along the top and covers the page with
 * its outline until the new page is ready. One listener, so no link can miss it.
 */
export function NavLoading() {
  const t = useT('common');
  const router = useRouter();
  const pathname = usePathname();
  const [link, setLink] = useState<HTMLAnchorElement | null>(null);

  useEffect(() => {
    const warm = (e: Event) => {
      const to = target(e);
      if (to) router.prefetch(to.path);
    };
    const click = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const to = target(e);
      if (to) setLink(to.link);
    };
    // Coming back with the browser's own back button can restore a frozen page.
    const shown = () => setLink(null);
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('focusin', warm);
    document.addEventListener('click', click);
    window.addEventListener('pageshow', shown);
    return () => {
      document.removeEventListener('pointerover', warm);
      document.removeEventListener('focusin', warm);
      document.removeEventListener('click', click);
      window.removeEventListener('pageshow', shown);
    };
  }, [router]);

  useEffect(() => setLink(null), [pathname]);

  useEffect(() => {
    if (!link) return;
    link.dataset.pending = '';
    // Never trap her behind the cover if a page fails to open.
    const giveUp = setTimeout(() => setLink(null), 15000);
    return () => {
      clearTimeout(giveUp);
      delete link.dataset.pending;
    };
  }, [link]);

  return (
    <div role="status" data-noprint>
      {link && (
        <>
          <span className="sr-only">{t('loading')}</span>
          <span aria-hidden data-nav-loading className="nav-line fixed inset-x-0 top-0 z-[80] h-[3px] bg-accent-fill" />
          <div aria-hidden className="nav-cover fixed inset-0 z-30 bg-paper">
            <div className="mx-auto flex max-w-[1168px] flex-col gap-4 px-4 pt-[144px] lg:px-6 lg:pt-[108px]">
              <span className="h-9 w-3/5 max-w-[340px] rounded-md bg-line" />
              <span className="h-5 w-4/5 max-w-[520px] rounded-md bg-line" />
              <div className="mt-2 grid gap-4 lg:grid-cols-2">
                <span className="h-44 rounded-lg border border-line bg-surface" />
                <span className="h-44 rounded-lg border border-line bg-surface" />
                <span className="hidden h-44 rounded-lg border border-line bg-surface lg:block" />
                <span className="hidden h-44 rounded-lg border border-line bg-surface lg:block" />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
