import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

const VARIANTS = {
  plain: 'border border-line bg-surface',
  strong: 'border border-line-strong bg-surface',
  warm: 'bg-accent-soft',
  calm: 'bg-teal-soft',
  outlined: 'border-2 border-accent-fill bg-surface',
  emergency: 'bg-emergency text-on-emergency',
} as const;

export function Card({
  variant = 'plain',
  as: Tag = 'div',
  className,
  ...props
}: ComponentProps<'div'> & { variant?: keyof typeof VARIANTS; as?: 'div' | 'section' | 'article' }) {
  return <Tag className={cn('card rounded-lg', VARIANTS[variant], className)} {...props} />;
}
