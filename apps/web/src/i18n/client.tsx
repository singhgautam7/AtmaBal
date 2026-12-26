'use client';

import type { ReactNode } from 'react';
import { NextIntlClientProvider, useLocale, useMessages, useTranslations } from 'next-intl';
import { withDigits } from './dates';
import { makeT, type Messages, type T } from './translate';

/** Text for the client components of one page. Rendered by <PageShell>. */
export function TextProvider({
  lang,
  messages,
  children,
}: {
  lang: string;
  messages: Record<string, Messages>;
  children: ReactNode;
}) {
  return (
    <NextIntlClientProvider locale={withDigits(lang)} messages={messages as never} timeZone="Asia/Kolkata">
      {children}
    </NextIntlClientProvider>
  );
}

/** Client text hook. The page must pass this namespace to <PageShell client>. */
export function useT(ns: string): T {
  const translate = useTranslations(ns) as unknown as (key: string) => string;
  const messages = useMessages() as unknown as Record<string, Messages>;
  return makeT(useLang(), translate, messages[ns] ?? {});
}

/** Language the page text is in (not always the one in the URL). */
export const useLang = () => useLocale().split('-')[0]!;
