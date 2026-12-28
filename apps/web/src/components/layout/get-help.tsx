import Link from 'next/link';
import { IconPhone } from '@/components/icons';
import { cn } from '@/lib/cn';

/** "Get help now". On every page. `pill` sits in the header, `button` on the breathing player. */
export function GetHelpLink({
  locale,
  label,
  shape,
  className,
}: {
  locale: string;
  label: string;
  shape: 'pill' | 'button';
  className?: string;
}) {
  return (
    <Link
      href={`/${locale}/unsafe/`}
      data-noprint
      className={cn(
        'press items-center bg-emergency font-bold leading-tight text-on-emergency',
        shape === 'pill'
          ? 'flex min-h-12 flex-none gap-2 whitespace-nowrap rounded-pill px-4 text-[16px] slim:text-[14px]'
          : 'h-16 gap-3 rounded-lg ps-[22px] pe-[26px] text-[19px] shadow-help',
        className,
      )}
    >
      <IconPhone size={shape === 'pill' ? 19 : 21} strokeWidth={2} />
      <span>{label}</span>
    </Link>
  );
}
