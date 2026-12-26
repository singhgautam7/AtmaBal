import Link from 'next/link';
import { IconChevronRight, IconPhone } from '@/components/icons';
import { cn } from '@/lib/cn';

/** "Get help now". On every page. */
export function GetHelpLink({
  locale,
  label,
  shape,
  className,
}: {
  locale: string;
  label: string;
  shape: 'strip' | 'button';
  className?: string;
}) {
  return (
    <Link
      href={`/${locale}/unsafe/`}
      data-noprint
      className={cn(
        'press items-center rounded-lg bg-emergency font-bold leading-tight text-on-emergency',
        shape === 'strip'
          ? 'flex min-h-[50px] gap-2.5 px-4 text-[18px] long:text-[16px]'
          : 'h-16 gap-3 ps-[22px] pe-[26px] text-[19px] shadow-help',
        className,
      )}
    >
      <IconPhone size={21} strokeWidth={2} />
      <span className="flex-1">{label}</span>
      {shape === 'strip' && <IconChevronRight strokeWidth={2.2} />}
    </Link>
  );
}
