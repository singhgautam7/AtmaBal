import type { Metadata, Viewport } from 'next';
import { pageI18n } from '@/i18n/server';
import { PAPER } from '@/lib/theme';

const meta = pageI18n('en').t('meta');

/** Browser tab and history stay neutral. Only the shared link preview is branded. */
export const rootMetadata: Metadata = {
  metadataBase: new URL('https://atmabal.in'),
  title: meta('neutral.title'),
  description: meta('neutral.description'),
  manifest: '/manifest.webmanifest',
  // Added to her phone: the neutral brand name under the flame, opened without browser bars.
  appleWebApp: { capable: true, title: meta('brand') },
  icons: { apple: '/icons/apple-touch-icon.png' },
  // Older iPhones only read Apple's own name for this.
  other: { 'apple-mobile-web-app-capable': 'yes' },
  openGraph: {
    type: 'website',
    siteName: meta('brand'),
    title: meta('share.title'),
    description: meta('share.description'),
  },
  twitter: {
    card: 'summary_large_image',
    title: meta('share.title'),
    description: meta('share.description'),
  },
};

export const rootViewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: PAPER.light,
};

/**
 * Runs before paint so a saved theme never flashes. Light unless she picked
 * another. The browser bar uses the first colour it finds.
 */
export const THEME_SCRIPT = `try{var d=document.documentElement,t=localStorage.getItem('theme');if(t==='system'){delete d.dataset.theme;t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}else if(t==='dark')d.dataset.theme=t;if(t==='dark'){var m=document.createElement('meta');m.name='theme-color';m.content='${PAPER.dark}';m.dataset.own='';document.head.prepend(m)}}catch(e){}`;
