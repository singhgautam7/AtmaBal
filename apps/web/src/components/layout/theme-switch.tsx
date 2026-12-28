'use client';

import { useEffect, useState } from 'react';
import { Segmented } from '@/components/periods/segmented';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { PAPER } from '@/lib/theme';

const THEMES = ['light', 'dark', 'system'] as const;
type Theme = (typeof THEMES)[number];
const EVENT = 'themechange';

/** No mark on <html> means "follow the device". Light is the default (see THEME_SCRIPT). */
function read(): Theme {
  const t = document.documentElement.dataset.theme;
  return t === 'light' || t === 'dark' ? t : 'system';
}

function paintBar(next: Theme) {
  document.querySelector('meta[name=theme-color][data-own]')?.remove();
  const dark = next === 'dark' || (next === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  if (!dark) return;
  const meta = document.createElement('meta');
  meta.name = 'theme-color';
  meta.content = PAPER.dark;
  meta.dataset.own = '';
  document.head.prepend(meta);
}

function pick(next: Theme) {
  const apply = () => {
    if (next === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = next;
    paintBar(next);
    window.dispatchEvent(new Event(EVENT));
  };
  if ('startViewTransition' in document) document.startViewTransition(apply);
  else apply();
  try {
    localStorage.setItem('theme', next);
  } catch {
    // Private mode: the choice lasts until the page closes.
  }
}

function useTheme(): Theme {
  const [theme, setTheme] = useState<Theme>('light');
  useEffect(() => {
    const sync = () => setTheme(read());
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return theme;
}

const ICONS: Record<Theme, string> = {
  system: 'M4.5 5h15a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 14.5v-8A1.5 1.5 0 0 1 4.5 5zM9 20h6M12 16v4',
  light:
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 3v1.5M12 19.5V21M3 12h1.5M19.5 12H21M5.6 5.6l1.1 1.1M17.3 17.3l1.1 1.1M5.6 18.4l1.1-1.1M17.3 6.7l1.1-1.1',
  dark: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
};

function ThemeIcon({ theme }: { theme: Theme }) {
  return (
    <svg aria-hidden width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={ICONS[theme]} />
    </svg>
  );
}

/** The three themes as one switch, in the phone menu. */
export function ThemeSwitch() {
  const t = useT('common');
  const theme = useTheme();
  return (
    <Segmented
      label={t('theme.label')}
      value={theme}
      onChange={pick}
      options={(['system', 'light', 'dark'] as const).map((id) => ({ id, text: t(`theme.${id}`) }))}
    />
  );
}

/** One icon in the header. It opens the list of themes. */
export function ThemeMenu() {
  const t = useT('common');
  const theme = useTheme();
  return (
    <details data-menu name="header-menu" className="fold relative">
      <summary
        aria-label={t('theme.button', { name: t(`theme.${theme}`) })}
        className="flex h-12 w-12 items-center justify-center rounded-pill text-ink-soft hover:bg-accent-soft"
      >
        {/* In a span, or it would turn like an arrow when the list opens. */}
        <span>
          <ThemeIcon theme={theme} />
        </span>
      </summary>
      <ul className="rise absolute end-0 top-[54px] z-10 w-48 rounded-md border border-line-strong bg-surface p-1.5 shadow-pop">
        {THEMES.map((id) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={theme === id}
              onClick={(e) => {
                const menu = e.currentTarget.closest('details')!;
                menu.open = false;
                menu.querySelector('summary')!.focus();
                pick(id);
              }}
              className={cn(
                'flex min-h-12 w-full items-center gap-3 rounded-sm px-3 text-[17px] font-semibold text-ink',
                theme === id && 'bg-accent-soft',
              )}
            >
              <ThemeIcon theme={id} />
              {t(`theme.${id}`)}
            </button>
          </li>
        ))}
      </ul>
    </details>
  );
}
