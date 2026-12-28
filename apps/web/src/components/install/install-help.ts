/** Every string of the panel. A language without all of them gets no row. */
export const INSTALL_KEYS = [
  'row',
  'warning',
  'button',
  'done',
  'inApp',
  'copy',
  'iphone',
  'android',
  'share',
  'toHome',
  'add',
  'menu',
  'chromeAdd',
  'confirm',
  'samsungMenu',
  'samsungAdd',
  'samsungHome',
  'firefoxAdd',
] as const;

export type InstallHelp = 'prompt' | 'inApp' | 'ios' | 'samsung' | 'firefox' | 'android' | 'both';

/** Picks which help to show, nothing else. `both` when we cannot tell. */
export function installHelp(ua: string, hasEvent: boolean): InstallHelp {
  if (hasEvent) return 'prompt';
  if (/FBAN|FBAV|FB_IAB|Instagram|WhatsApp|; wv\)/.test(ua)) return 'inApp';
  // An iPad says it is a Macintosh. The row only shows on touch screens.
  if (/iPhone|iPad|iPod|Macintosh/.test(ua)) return 'ios';
  if (!/Android/.test(ua)) return 'both';
  if (/SamsungBrowser/.test(ua)) return 'samsung';
  if (/Firefox/.test(ua)) return 'firefox';
  if (/EdgA|OPR|UCBrowser|MiuiBrowser/.test(ua)) return 'both';
  return /Chrome/.test(ua) ? 'android' : 'both';
}

/** Opened from the icon on her phone. Old iPhones only set `standalone`. */
export const isInstalled = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
