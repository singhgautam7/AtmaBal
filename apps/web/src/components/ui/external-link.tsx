'use client';

import type { ComponentProps } from 'react';
import { useT } from '@/i18n/client';

/** Opens in a new tab and says so to screen readers. */
export function ExternalLink({ children, ...props }: ComponentProps<'a'>) {
  const t = useT('common');
  return (
    <a {...props} target="_blank" rel="noopener noreferrer">
      {children}
      <span className="sr-only"> ({t('guide.newTab')})</span>
    </a>
  );
}
