import type { ReactNode } from 'react';
import { Icon } from '@/components/icon';
import { ROUTE_ICONS } from '@/components/route-icons';

/** Finished icons for search results, so the client does not get the whole set. Server only. */
export const searchIcons = (): Record<string, ReactNode> =>
  Object.fromEntries(
    [...new Set([...Object.values(ROUTE_ICONS), 'book' as const])].map((name) => [
      name,
      name && <Icon key={name} name={name} size={22} />,
    ]),
  );
