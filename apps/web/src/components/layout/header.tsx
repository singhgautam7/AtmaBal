'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useT } from '@/i18n/client';
import {
  DiyaMark,
  IconBook,
  IconClose,
  IconHome,
  IconMenu,
  IconPin,
  IconSearch,
  IconWind,
} from '@/components/icons';
import { getGuide } from '@/data/guides';
import { cn } from '@/lib/cn';
import { GetHelpLink } from './get-help';
import { LanguageMenu } from './language-menu';
import { FOOT } from './nav';
import { ThemeMenu } from './theme-switch';

export type HelpStrip = 'default' | 'home' | 'none';

const NAV = [
  { route: '', key: 'home', Icon: IconHome },
  { route: 'map', key: 'map', Icon: IconPin },
  { route: 'guides', key: 'guides', Icon: IconBook },
  { route: 'calm', key: 'calm', Icon: IconWind },
] as const;

const OPEN_MENU = 'details[data-menu][open]';

const MORE = ['options', 'helping', 'travel', 'work', 'under18', 'crime'] as const;

const GUIDE_SECTIONS = ['guides', 'periods', 'photos', 'work', 'body', 'under18'];

function navRoute(page: string): string {
  if (page === 'calm' || page.startsWith('calm/')) return 'calm';
  if (GUIDE_SECTIONS.includes(page.split('/')[0]!) || getGuide(page)) return 'guides';
  return page;
}

export function Header({
  locale,
  page,
  helpStrip,
  machine,
}: {
  locale: string;
  page: string;
  helpStrip: HelpStrip;
  /** The text is a translation no person has checked. */
  machine: boolean;
}) {
  const t = useT('common');
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const href = (route: string) => `/${locale}/${route ? `${route}/` : ''}`;
  const current = navRoute(page);
  const search = {
    href: href('search'),
    prefetch: false,
    'aria-current': current === 'search' ? ('page' as const) : undefined,
    // Already there: go to the box, so the tap always does something.
    onClick: (e: MouseEvent) => {
      if (current !== 'search') return;
      e.preventDefault();
      setOpen(false);
      setTimeout(() => document.getElementById('site-search')?.focus());
    },
  };

  // Home: the strip appears once the unsafe card has scrolled away.
  useEffect(() => {
    if (helpStrip !== 'home') return;
    const onScroll = () => setScrolled((past) => window.scrollY > (past ? 110 : 190));
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [helpStrip]);

  // While the menu is open the rest of the page cannot be reached.
  useEffect(() => {
    if (!open) return;
    const behind = document.querySelectorAll<HTMLElement>('[data-behind-menu]');
    behind.forEach((el) => (el.inert = true));
    document.body.style.overflow = 'hidden';
    const wide = window.matchMedia('(min-width: 64rem)');
    const onWide = () => wide.matches && setOpen(false);
    wide.addEventListener('change', onWide);
    return () => {
      behind.forEach((el) => (el.inert = false));
      document.body.style.overflow = '';
      wide.removeEventListener('change', onWide);
    };
  }, [open]);

  // A tap elsewhere closes the theme or language list.
  useEffect(() => {
    const outside = (e: PointerEvent) => {
      const menu = document.querySelector<HTMLDetailsElement>(OPEN_MENU);
      if (menu && !menu.contains(e.target as Node)) menu.open = false;
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, []);

  // Escape closes an open list, else the menu.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const menu = document.querySelector<HTMLDetailsElement>(OPEN_MENU);
      if (menu) menu.open = false;
      else if (open) {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const strip = helpStrip === 'default' || (helpStrip === 'home' && (open || scrolled));

  return (
    <header
      data-noprint
      role={open ? 'dialog' : undefined}
      aria-modal={open || undefined}
      aria-label={open ? t('header.main') : undefined}
      className={cn(
        'z-40 bg-paper lg:pointer-events-none lg:fixed lg:inset-x-0 lg:top-0 lg:border-0 lg:bg-transparent',
        open ? 'fixed inset-0 flex flex-col' : 'sticky top-0 border-b border-line',
      )}
    >
      <div
        className="flex flex-none items-center py-2 ps-1.5 pe-4 lg:justify-between lg:gap-4 lg:px-6 lg:py-4"
      >
        <button
          ref={toggle}
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? t('header.closeMenu') : t('header.openMenu')}
          className="site-nav flex h-12 w-12 flex-none items-center justify-center lg:hidden"
        >
          {open ? <IconClose size={26} /> : <IconMenu size={26} />}
        </button>

        <div className="site-nav min-w-0 flex-1 lg:flex lg:flex-none xl:flex-1">
          <Link
            href={href('')}
            prefetch={false}
            aria-label={t('header.homeLabel')}
            className="ms-0.5 inline-flex max-w-full min-h-12 min-w-12 items-center gap-[7px] text-ink lg:pointer-events-auto lg:rounded-pill lg:bg-paper lg:ps-2.5 lg:pe-4"
          >
            <DiyaMark />
            <span
              className="truncate font-display text-[18px] font-semibold max-[345px]:hidden lg:text-[19px]"
            >
              {t('brand')}
            </span>
          </Link>
        </div>

        <nav
          aria-label={t('header.main')}
          className="site-nav pointer-events-auto hidden h-[60px] items-center gap-0.5 rounded-pill border border-line-strong bg-surface p-[5px] shadow-nav lg:flex"
        >
          {NAV.map(({ route, key, Icon }) => (
            <Link
              key={key}
              href={href(route)}
              prefetch={false}
              aria-current={current === route ? 'page' : undefined}
              className="flex h-12 items-center gap-2 whitespace-nowrap rounded-pill ps-3.5 pe-[18px] font-semibold text-ink-soft aria-[current]:bg-accent-soft aria-[current]:font-bold aria-[current]:text-accent-deep"
            >
              <Icon size={22} strokeWidth={1.8} />
              {t(`nav.${key}`)}
            </Link>
          ))}
          <span aria-hidden className="mx-1.5 h-7 w-px bg-line-strong" />
          <Link
            {...search}
            aria-label={t('header.search')}
            className="flex h-12 w-12 items-center justify-center rounded-pill text-ink-soft hover:bg-accent-soft aria-[current]:bg-accent-soft aria-[current]:text-accent-deep"
          >
            <IconSearch size={21} strokeWidth={1.8} />
          </Link>
          <ThemeMenu />
          <LanguageMenu locale={locale} page={page} machine={machine} />
        </nav>

        <Link {...search} aria-label={t('header.search')} className="site-nav flex h-12 w-12 flex-none items-center justify-center text-ink-soft lg:hidden">
          <IconSearch size={23} strokeWidth={1.8} />
        </Link>
        <ThemeMenu className="site-nav flex-none lg:hidden" />
        <LanguageMenu locale={locale} page={page} machine={machine} className="site-nav flex-none lg:hidden" />

        {/* As wide as the brand's side, so the bar sits in the middle where there is room. */}
        <span className="hidden xl:block xl:flex-1" />
      </div>

      {strip && (
        <div
          className={cn(
            'px-4 pb-2 lg:hidden',
            // On Home it floats under the header, so the page does not jump.
            helpStrip === 'home' && !open && 'absolute inset-x-0 top-full border-b border-line bg-paper',
          )}
        >
          <GetHelpLink locale={locale} label={t('help.now')} shape="strip" />
        </div>
      )}

      {open && (
        <nav
          aria-label={t('header.main')}
          onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto border-t border-line px-4 pb-5 pt-3 lg:hidden"
        >
          <Link
            {...search}
            className="mb-2 flex min-h-[52px] flex-none items-center gap-2.5 rounded-pill border-[1.5px] border-line-control bg-surface px-4 text-ink-faint"
          >
            <IconSearch size={20} strokeWidth={1.8} />
            {t('header.searchAll')}
          </Link>
          {NAV.map(({ route, key, Icon }) => (
            <Link
              key={key}
              href={href(route)}
              prefetch={false}
              aria-current={current === route ? 'page' : undefined}
              className="flex min-h-[54px] flex-none items-center gap-3.5 rounded-md px-3.5 text-[19px] font-semibold text-ink aria-[current]:bg-accent-soft aria-[current]:font-bold aria-[current]:text-accent-deep"
            >
              <Icon size={24} strokeWidth={1.8} />
              {t(`nav.${key}`)}
            </Link>
          ))}
          <span aria-hidden className="mx-3.5 my-2 h-px flex-none bg-line" />
          {MORE.map((route) => (
            <Link
              key={route}
              href={href(route)}
              prefetch={false}
              className="flex min-h-12 flex-none items-center px-3.5 text-[17px] font-medium text-ink"
            >
              {t(`nav.${route}`)}
            </Link>
          ))}
          <span aria-hidden className="mx-3.5 my-2 h-px flex-none bg-line" />
          <div className="flex flex-none flex-wrap gap-x-[22px] px-3.5">
            {FOOT.map((route) => (
              <Link key={route} href={href(route)} prefetch={false} className="flex min-h-12 items-center font-semibold">
                {t(`nav.${route}`)}
              </Link>
            ))}
          </div>
          <p className="mt-3 flex-none px-3.5 text-[15px] text-ink-soft">{t('privacy.history')}</p>
        </nav>
      )}
    </header>
  );
}
