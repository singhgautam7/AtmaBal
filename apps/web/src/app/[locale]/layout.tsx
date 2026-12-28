import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@/styles/globals.css';
import { INSTALL_SCRIPT } from '@/components/install/install-script';
import { SwRegister } from '@/components/sw-register';
import { getLanguage, locales } from '@/i18n/routing';
import { fontClass } from '../fonts';
import { THEME_SCRIPT, rootMetadata, rootViewport } from '../metadata';

/** Each language has its own manifest, so the installed app opens in it. */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  return { ...rootMetadata, manifest: `/manifests/${(await params).locale}.webmanifest` };
}

export const viewport = rootViewport;
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

/** Root layout of every page under a language. */
export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return (
    <html
      lang={locale}
      dir={getLanguage(locale)?.direction ?? 'ltr'}
      className={fontClass(locale)}
      data-theme="light"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: INSTALL_SCRIPT }} />
      </head>
      <body>
        {children}
        <SwRegister />
      </body>
    </html>
  );
}
