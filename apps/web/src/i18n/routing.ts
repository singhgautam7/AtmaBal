import languages from '../../locales/languages.json';

/**
 * Languages come from locales/languages.json. To add one: add its folder of
 * text files and one line there. A language with `ready: false` still has
 * routes, but every page shows whole in English with a notice.
 */
export interface Language {
  code: string;
  nativeName: string;
  direction: 'ltr' | 'rtl';
  ready: boolean;
}

export const LANGUAGES = languages as Language[];
export const locales: string[] = LANGUAGES.map((l) => l.code);
export const defaultLocale = 'en';

export function getLanguage(code: string): Language | undefined {
  return LANGUAGES.find((l) => l.code === code);
}
