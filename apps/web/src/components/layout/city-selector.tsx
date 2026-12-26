'use client';

import { useRef, useState } from 'react';
import { IconChevronDown } from '@/components/icons';
import { PopSheet } from '@/components/ui/pop-sheet';
import { cn } from '@/lib/cn';

/** The city as a button that opens all cities as chips. */
export function CitySelector({
  cities,
  value,
  onChange,
  label,
  look = 'text',
}: {
  cities: readonly { id: string; name: string }[];
  value: string;
  onChange: (id: string) => void;
  /** Accessible name, from the page's own text. */
  label: string;
  look?: 'text' | 'pill';
}) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const name = cities.find((c) => c.id === value)?.name ?? value;

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${name}`}
        onClick={() => setOpen(true)}
        className={cn(
          'inline-flex min-h-12 flex-none items-center gap-1.5 whitespace-nowrap font-bold',
          look === 'pill'
            ? 'press rounded-pill border-[1.5px] border-line-control bg-surface ps-[15px] pe-[11px] text-[17px] text-ink'
            : 'px-1 text-[16px] text-accent-deep',
        )}
      >
        {name}
        <IconChevronDown size={look === 'pill' ? 17 : 14} strokeWidth={2.2} className="flex-none" />
      </button>
      <PopSheet open={open} onClose={() => setOpen(false)} anchor={button} align="right" label={label} className="lg:w-[420px]">
        <p aria-hidden className="title-section pb-3 lg:sr-only">
          {label}
        </p>
        <div className="flex flex-wrap gap-2">
          {cities.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={c.id === value}
              onClick={() => {
                onChange(c.id);
                setOpen(false);
              }}
              className={cn(
                'press min-h-12 rounded-pill border-[1.5px] px-4 text-[16px]',
                c.id === value ? 'border-teal bg-teal font-bold text-on-fill' : 'border-line-control bg-surface font-medium text-ink',
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      </PopSheet>
    </>
  );
}
