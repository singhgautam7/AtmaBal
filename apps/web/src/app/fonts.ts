import {
  IBM_Plex_Sans,
  IBM_Plex_Sans_Devanagari,
  Noto_Serif_Devanagari,
  Spectral,
} from 'next/font/google';

const spectral = Spectral({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-spectral',
});
const plex = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex',
});
const plexDeva = IBM_Plex_Sans_Devanagari({
  subsets: ['devanagari'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-deva',
  preload: false,
});
const notoDeva = Noto_Serif_Devanagari({
  subsets: ['devanagari'],
  weight: ['500', '600'],
  variable: '--font-noto-serif-deva',
  preload: false,
});

/** Devanagari fonts load only on Hindi and Marathi pages. Other scripts use the phone's own font. */
export function fontClass(locale: string): string {
  const latin = `${spectral.variable} ${plex.variable}`;
  return locale === 'hi' || locale === 'mr' ? `${latin} ${plexDeva.variable} ${notoDeva.variable}` : latin;
}
