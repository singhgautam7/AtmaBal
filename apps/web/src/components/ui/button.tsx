import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

const VARIANTS = {
  primary: 'bg-accent-fill text-on-fill',
  emergency: 'bg-emergency text-on-emergency',
  /** Solid button inside an emergency card. */
  onEmergency: 'bg-on-emergency text-emergency',
  outline: 'border-[1.5px] border-line-control bg-transparent text-ink',
  text: 'bg-transparent text-accent-deep',
} as const;

export type ButtonVariant = keyof typeof VARIANTS;

export function buttonClass(variant: ButtonVariant = 'primary', className?: string): string {
  return cn(
    'press inline-flex min-h-12 items-center justify-center gap-2 rounded-pill px-5 py-2 text-center text-[17px] font-bold leading-tight disabled:opacity-60',
    VARIANTS[variant],
    className,
  );
}

export function Button({
  variant,
  className,
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: ButtonVariant }) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}

/** Internal link that looks like a button. `href` includes the language. */
export function ButtonLink({
  variant,
  className,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link prefetch={false} className={buttonClass(variant, className)} {...props} />;
}
