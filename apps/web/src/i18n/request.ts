import { getRequestConfig } from 'next-intl/server';

/** next-intl needs this file. Text is loaded per page in ./server.ts instead. */
export default getRequestConfig(async ({ requestLocale }) => ({
  locale: (await requestLocale) ?? 'en',
  messages: {},
}));
