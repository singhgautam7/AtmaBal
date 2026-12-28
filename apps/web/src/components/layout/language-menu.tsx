'use client';

import { IconChevronRight, IconGlobe } from '@/components/icons';
import { useT, useLang } from '@/i18n/client';
import { LANGUAGES, getLanguage } from '@/i18n/routing';

interface Props {
  locale: string;
  page: string;
  machine: boolean;
}

/** Languages that are not ready show, but cannot be picked. */
function LanguageList({ locale, page, machine }: Props) {
  const t = useT('common');

  const remember = (code: string) => {
    try {
      localStorage.setItem('lang', code);
    } catch {
      // Private mode: nothing to remember.
    }
  };

  return (
    <>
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
    </>
  );
}

/** Desktop: a globe and the language's name in the navigation pill. Native <details>. */
export function LanguageMenu(props: Props) {
  const t = useT('common');
  const lang = useLang();
  const name = getLanguage(lang)?.nativeName ?? lang;
  return (
    <details data-menu name="header-menu" className="fold relative">
      <summary
        aria-label={t('language.label', { name })}
        className="flex h-12 min-w-12 items-center justify-center gap-2 rounded-pill px-3 font-semibold text-ink-soft hover:bg-accent-soft"
      >
        {/* In a span, or it would turn like an arrow when the list opens. */}
        <span>
          <IconGlobe size={21} strokeWidth={1.8} />
        </span>
        {name}
      </summary>
      <div className="rise absolute end-0 top-[54px] z-10 max-h-[min(70dvh,560px)] w-64 overflow-y-auto overscroll-contain rounded-md border border-line-strong bg-surface p-1.5 shadow-pop">
        <p className="px-3 py-1 text-[14px] font-semibold text-ink-faint">{t('language.title')}</p>
        <LanguageList {...props} />
      </div>
    </details>
  );
}

/** Phone menu: the current language, a few others in their own script, then the whole list. */
export function LanguageRow(props: Props) {
  const t = useT('common');
  const lang = useLang();
  const name = getLanguage(lang)?.nativeName ?? lang;
  const others = ['en', 'hi', 'ta', 'ur']
    .filter((code) => code !== lang && getLanguage(code)?.ready)
    .slice(0, 3);
  return (
    <details className="fold flex-none rounded-lg border border-line-control">
      <summary
        aria-label={t('language.label', { name })}
        className="flex min-h-[54px] items-center gap-3 px-4"
      >
        <span className="text-accent-deep">
          <IconGlobe size={22} strokeWidth={1.8} />
        </span>
        <span className="font-bold">{name}</span>
        <span className="flex min-w-0 flex-1 gap-2 overflow-hidden whitespace-nowrap text-ink-soft">
          {others.map((code) => (
            <span key={code} lang={code}>
              {getLanguage(code)!.nativeName}
            </span>
          ))}
        </span>
        <IconChevronRight size={18} className="flex-none text-ink-faint" />
      </summary>
      <div className="border-t border-line p-1.5">
        <LanguageList {...props} />
      </div>
    </details>
  );
}
