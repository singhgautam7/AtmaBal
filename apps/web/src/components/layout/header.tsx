'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useT } from '@/i18n/client';
import {
  DiyaMark,
  IconBag,
  IconBars,
  IconBook,
  IconBrief,
  IconClose,
  IconGirl,
  IconHome,
  IconMenu,
  IconPeople,
  IconPhone,
  IconPin,
  IconSearch,
  IconShield,
  IconWind,
} from '@/components/icons';
import { AppBack } from '@/components/install/app-back';
import { getGuide } from '@/data/guides';
import { cn } from '@/lib/cn';
import { GetHelpLink } from './get-help';
import { LanguageMenu, LanguageRow } from './language-menu';
import { FOOT } from './nav';
import { ThemeMenu, ThemeSwitch } from './theme-switch';

const NAV = [
  { route: '', key: 'home', Icon: IconHome },
  { route: 'map', key: 'map', Icon: IconPin },
  { route: 'guides', key: 'guides', Icon: IconBook },
  { route: 'calm', key: 'calm', Icon: IconWind },
] as const;

const OPEN_MENU = 'details[data-menu][open]';

/** The menu's second group. */
const MORE = [
  { route: 'options', Icon: IconShield },
  { route: 'helping', Icon: IconPeople },
  { route: 'travel', Icon: IconBag },
  { route: 'work', Icon: IconBrief },
  { route: 'under18', Icon: IconGirl },
  { route: 'crime', Icon: IconBars },
  { route: 'helplines', Icon: IconPhone },
] as const;

const GUIDE_SECTIONS = ['guides', 'periods', 'photos', 'work', 'body', 'under18'];

function navRoute(page: string): string {
  if (page === 'calm' || page.startsWith('calm/')) return 'calm';
  if (GUIDE_SECTIONS.includes(page.split('/')[0]!) || getGuide(page)) return 'guides';
  return page;
}

export function Header({
  locale,
  page,
  machine,
  backHref,
  menuExtra,
}: {
  locale: string;
  page: string;
  /** The text is a translation no person has checked. */
  machine: boolean;
  /** Where "back" goes, in the installed app. */
  backHref?: string;
  /** Shown at the end of the phone menu. */
  menuExtra?: ReactNode;
}) {
  const t = useT('common');
  const [open, setOpen] = useState(false);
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

  const row = 'flex flex-none items-center gap-3.5 rounded-md px-3.5 text-ink aria-[current]:bg-accent-soft aria-[current]:font-bold aria-[current]:text-accent-deep';

  return (
    <header
      data-noprint
      role={open ? 'dialog' : undefined}
      aria-modal={open || undefined}
      aria-label={open ? t('header.main') : undefined}
      className={`z-40 bg-paper pt-[env(safe-area-inset-top)] lg:pointer-events-none lg:fixed lg:inset-x-0 lg:top-0 lg:border-0 lg:bg-transparent ${
        open ? 'fixed inset-0 flex flex-col' : 'sticky top-0 border-b border-line'
      }`}
    >
      {/* 63 px tall on phones, with the line under it. */}
      <div className="flex h-[62px] flex-none items-center gap-1 pl-[max(6px,env(safe-area-inset-left))] pr-[max(12px,env(safe-area-inset-right))] lg:h-auto lg:gap-4 lg:px-6 lg:py-4">
        {backHref && <AppBack href={backHref} className="site-nav lg:pointer-events-auto" />}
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

        <div className="site-nav min-w-0 flex-1 xl:flex-1 lg:max-xl:flex-none">
          <Link
            href={href('')}
            prefetch={false}
            aria-label={t('header.homeLabel')}
            className="inline-flex max-w-full min-h-12 min-w-12 items-center gap-[7px] text-ink lg:pointer-events-auto lg:rounded-pill lg:bg-paper lg:ps-2.5 lg:pe-4"
          >
            <DiyaMark />
            <span
              className={cn(
                'truncate font-display text-[18px] font-semibold max-[345px]:hidden max-lg:slim:hidden max-[374px]:tight:hidden lg:text-[19px] lg:max-xl:hidden',
                // The installed app's back arrow needs the room.
                backHref && 'max-lg:[@media(display-mode:standalone)]:hidden',
              )}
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
              className="flex h-12 items-center gap-2 whitespace-nowrap rounded-pill px-3 font-semibold text-ink-soft aria-[current]:bg-accent-soft aria-[current]:font-bold aria-[current]:text-accent-deep xl:ps-3.5 xl:pe-[18px]"
            >
              <Icon size={22} strokeWidth={1.8} className="lg:max-xl:hidden" />
              {t(`nav.${key}`)}
            </Link>
          ))}
          <span aria-hidden className="mx-1 h-7 w-px bg-line-strong xl:mx-1.5" />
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

        {/* As wide as the brand's side, so the bar sits in the middle where there is room. */}
        <div className="pointer-events-auto flex flex-none justify-end lg:flex-1">
          {page !== 'unsafe' && <GetHelpLink locale={locale} label={t('help.now')} shape="pill" />}
        </div>
      </div>

      {open && (
        <nav
          aria-label={t('header.main')}
          onClick={(e) => (e.target as HTMLElement).closest('a') && setOpen(false)}
          className="flex min-h-0 flex-1 flex-col overflow-y-auto border-t border-line px-4 pb-[calc(20px+env(safe-area-inset-bottom))] pt-3 lg:hidden"
        >
          <LanguageRow locale={locale} page={page} machine={machine} />
          <Link
            {...search}
            className="my-2 flex min-h-[52px] flex-none items-center gap-2.5 rounded-pill border-[1.5px] border-line-control bg-surface px-4 text-ink-faint"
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
              className={`${row} min-h-[52px] text-[19px] font-semibold`}
            >
              <Icon size={24} strokeWidth={1.8} />
              {t(`nav.${key}`)}
            </Link>
          ))}
          <span aria-hidden className="mx-3.5 my-2 h-px flex-none bg-line" />
          {MORE.map(({ route, Icon }) => (
            <Link key={route} href={href(route)} prefetch={false} className={`${row} min-h-12 text-[17px] font-medium`}>
              <Icon size={22} strokeWidth={1.8} className="text-accent-deep" />
              {t(`nav.${route}`)}
            </Link>
          ))}
          <p className="mt-3 mb-1.5 flex-none font-bold">{t('theme.label')}</p>
          <div className="flex-none">
            <ThemeSwitch />
          </div>
          <span aria-hidden className="my-3 h-px flex-none bg-line" />
          <div className="flex flex-none flex-wrap gap-x-[22px]">
            {FOOT.filter((route) => route !== 'helplines').map((route) => (
              <Link key={route} href={href(route)} prefetch={false} className="flex min-h-12 items-center font-semibold">
                {t(`nav.${route}`)}
              </Link>
            ))}
          </div>
          <p className="mt-3 flex-none text-[15px] text-ink-soft">{t('privacy.history')}</p>
          {menuExtra}
        </nav>
      )}
    </header>
  );
}
