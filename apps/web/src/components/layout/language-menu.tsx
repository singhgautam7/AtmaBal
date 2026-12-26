'use client';

import { useT, useLang } from '@/i18n/client';
import { LANGUAGES, getLanguage } from '@/i18n/routing';
import { IconChevronDown } from '@/components/icons';
import { cn } from '@/lib/cn';

/** Native <details> list. Languages that are not ready show, but cannot be picked. */
export function LanguageMenu({
  locale,
  page,
  machine,
  className,
}: {
  locale: string;
  page: string;
  machine: boolean;
  className?: string;
}) {
  const t = useT('common');
  const lang = useLang();
  const name = getLanguage(lang)?.nativeName ?? lang;

  const remember = (code: string) => {
    try {
      localStorage.setItem('lang', code);
    } catch {
      // Private mode: nothing to remember.
    }
  };

  return (
    <details data-menu name="header-menu" className={cn('fold relative', className)}>
      <summary
        aria-label={t('language.label', { name })}
        className="flex h-12 min-w-12 items-center justify-center gap-1.5 text-[16px] font-bold text-ink-soft lg:rounded-pill lg:px-3 lg:font-semibold lg:hover:bg-accent-soft"
      >
        <span className="uppercase lg:hidden">{lang}</span>
        <span className="hidden lg:inline">{name}</span>
        <IconChevronDown size={15} strokeWidth={2.2} className="hidden lg:block" />
      </summary>
      <div className="rise absolute end-0 top-[54px] z-10 max-h-[min(70dvh,560px)] w-64 overflow-y-auto overscroll-contain rounded-md border border-line-strong bg-surface p-1.5 shadow-pop">
        <p className="px-3 py-1 text-[14px] font-semibold text-ink-faint">{t('language.title')}</p>
        <ul>
          {LANGUAGES.map((l) => (
            <li key={l.code}>
              {l.ready ? (
                <a
                  href={`/${l.code}/${page && page !== '404' ? `${page}/` : ''}`}
                  lang={l.code}
                  onClick={() => remember(l.code)}
                  aria-current={l.code === locale ? 'true' : undefined}
                  className="flex min-h-12 items-center rounded-sm px-3 text-[17px] font-semibold text-ink aria-[current]:bg-accent-soft"
                >
                  {l.nativeName}
                </a>
              ) : (
                <span aria-disabled="true" className="flex min-h-12 items-center px-3 text-[15px] text-ink-faint">
                  {t('language.soon', { name: l.nativeName })}
                </span>
              )}
            </li>
          ))}
        </ul>
        {machine && <p className="px-3 py-2 text-[14px] text-ink-soft">{t('language.machine')}</p>}
      </div>
    </details>
  );
}
