'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { isInstalled } from './install-help';

/**
 * A back arrow for the installed app, which has no browser bar. `href` is the
 * parent page, used when there is nothing to go back to.
 */
export function AppBack({ href, className }: { href: string; className?: string }) {
  const t = useT('common');
  const [installed, setInstalled] = useState(false);
  useEffect(() => setInstalled(isInstalled()), []);
  if (!installed) return null;
  return (
    <Link
      href={href}
      prefetch={false}
      aria-label={t('guide.back')}
      onClick={(e) => {
        const { navigation } = window as { navigation?: { canGoBack: boolean } };
        if (!(navigation ? navigation.canGoBack : window.history.length > 1)) return;
        e.preventDefault();
        window.history.back();
      }}
      className={cn('flex h-12 w-12 flex-none items-center justify-center text-ink', className)}
    >
      <svg
        aria-hidden
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="rtl:rotate-180"
      >
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
    </Link>
  );
}
