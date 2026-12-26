import Link from 'next/link';
import { IconChevronRight } from '@/components/icons';
import { pageCardKeys } from '@/data/guides';
import type { PageI18n } from '@/i18n/server';
import { cn } from '@/lib/cn';

export interface LinkItem {
  href: string;
  title: string;
  text?: string;
}

/** Link to any page of the site, with its title and one-line card text. */
export function pageLink(i18n: PageI18n, route: string): LinkItem {
  const keys = pageCardKeys(route);
  const t = i18n.t(keys.ns);
  return {
    href: `/${i18n.locale}/${route ? `${route}/` : ''}`,
    title: t(keys.title),
    text: t(keys.card),
  };
}

export function LinkList({ items, className }: { items: LinkItem[]; className?: string }) {
  return (
    <ul className={cn('rounded-lg border border-line bg-surface px-4 py-0.5', className)}>
      {items.map((item) => (
        <li key={item.href} className="border-b border-line last:border-b-0">
          <Link
            href={item.href}
            prefetch={false}
            className="flex min-h-[60px] items-center justify-between gap-3 py-2 text-ink"
          >
            <span className="flex flex-col">
              <span className="text-[17px] font-semibold leading-snug">{item.title}</span>
              {item.text && <span className="leading-snug text-ink-soft">{item.text}</span>}
            </span>
            <IconChevronRight strokeWidth={1.9} className="flex-none text-ink-faint" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
