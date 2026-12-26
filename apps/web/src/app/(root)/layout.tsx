import type { ReactNode } from 'react';
import '@/styles/globals.css';
import { fontClass } from '../fonts';
import { THEME_SCRIPT, rootMetadata, rootViewport } from '../metadata';

export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function RootOnlyLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={fontClass('en')} data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
