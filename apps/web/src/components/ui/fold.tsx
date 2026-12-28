import type { ReactNode } from 'react';
import { IconChevronDown } from '@/components/icons';

/** Folding question. Native <details>: works without JavaScript. */
export function Fold({
  title,
  icon,
  children,
  open,
}: {
  title: ReactNode;
  /** A finished 24 px icon. */
  icon?: ReactNode;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="fold border-b border-line last:border-b-0" open={open}>
      <summary className="flex min-h-[54px] items-center gap-3 py-2 text-[18px] font-semibold leading-snug">
        {icon && <span className="flex-none text-accent-deep">{icon}</span>}
        <span className="min-w-0 flex-1">{title}</span>
        <IconChevronDown size={19} strokeWidth={2} className="flex-none text-ink-faint" />
      </summary>
      <div className="pb-4 text-[17px]">{children}</div>
    </details>
  );
}
