import { getLanguage } from '@/i18n/routing';
import { pageI18n } from '@/i18n/server';
import { PAPER } from '@/lib/theme';

const icon = (file: string, size: number, purpose = 'any') => ({
  src: `/icons/${file}.png`,
  sizes: `${size}x${size}`,
  type: 'image/png',
  purpose,
});

/** The web app manifest of one language. Neutral words: it shows on her phone. */
export function manifestFor(locale: string) {
  const i18n = pageI18n(locale);
  const meta = i18n.t('meta');
  const t = i18n.t('common');
  return {
    // The same for every language, so the phone sees one app.
    id: '/en/',
    scope: '/',
    start_url: `/${locale}/`,
    lang: i18n.lang,
    dir: getLanguage(i18n.lang)?.direction ?? 'ltr',
    name: meta('brand'),
    short_name: meta('brand'),
    description: meta('neutral.description'),
    display: 'standalone',
    background_color: PAPER.light,
    theme_color: PAPER.light,
    icons: [icon('icon-192', 192), icon('icon-512', 512), icon('icon-maskable-512', 512, 'maskable')],
    shortcuts: [
      { name: t('help.now'), url: `/${locale}/unsafe/`, icons: [icon('icon-192', 192)] },
      { name: t('nav.map'), url: `/${locale}/map/`, icons: [icon('icon-192', 192)] },
    ],
  };
}
