import type { PageI18n } from '@/i18n/server';
import { INSTALL_KEYS } from './install-help';
import { InstallRow } from './install-row';

/**
 * "Add to your phone". Left out where the page's language has no words for it,
 * so no English shows on a translated page.
 */
export function Install({ i18n, variant }: { i18n: PageI18n; variant: 'menu' | 'home' }) {
  const t = i18n.t('common');
  const ready = t.has('close') && INSTALL_KEYS.every((key) => t.has(`install.${key}`));
  return ready ? <InstallRow variant={variant} locale={i18n.locale} /> : null;
}
