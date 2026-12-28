import Link from 'next/link';
import type { ReactNode } from 'react';
import { Icon } from '@/components/icon';
import { IconChevronRight } from '@/components/icons';
import { routeIcon } from '@/components/route-icons';
import { pageCardKeys } from '@/data/guides';
import type { PageI18n } from '@/i18n/server';
import { cn } from '@/lib/cn';

export interface LinkItem {
  href: string;
  title: string;
  text?: string;
  /** A finished icon: a client list gets it from the server, not the whole set. */
  icon?: ReactNode;
}

/** Link to any page of the site, with its title and one-line card text. */
export function pageLink(i18n: PageI18n, route: string): LinkItem {
  const keys = pageCardKeys(route);
  const t = i18n.t(keys.ns);
  return {
    href: `/${i18n.locale}/${route ? `${route}/` : ''}`,
    title: t(keys.title),
    text: t(keys.card),
    icon: <Icon name={routeIcon(route)} size={22} />,
  };
}

export function LinkList({
  items,
  className,
  titlesOnly,
}: {
  items: LinkItem[];
  className?: string;
  /** On phones, leave out the descriptions. */
  titlesOnly?: boolean;
}) {
  return (
    <ul className={cn('rounded-lg border border-line bg-surface px-4 py-0.5', className)}>
      {items.map((item) => (
        <li key={item.href} className="border-b border-line last:border-b-0">
          <Link
            href={item.href}
            prefetch={false}
            className="flex min-h-[60px] items-center gap-3 py-2 text-ink"
          >
            {item.icon && <span className="flex-none text-accent-deep">{item.icon}</span>}
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-[17px] font-semibold leading-snug">{item.title}</span>
              {item.text && (
                <span className={cn('leading-snug text-ink-soft', titlesOnly && 'max-lg:hidden')}>{item.text}</span>
              )}
            </span>
            <IconChevronRight strokeWidth={1.9} className="flex-none text-ink-faint" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
