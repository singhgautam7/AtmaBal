'use client';

import { cn } from '@/lib/cn';

/** A row of choices, one pressed. */
export function Segmented<V extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: readonly { id: V; text: string }[];
  value: V;
  onChange: (id: V) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex rounded-[28px] bg-teal-soft p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={o.id === value}
          onClick={() => onChange(o.id)}
          className={cn(
            'min-h-12 flex-1 rounded-pill px-1 font-semibold leading-tight',
            o.id === value && 'bg-teal font-bold text-on-fill',
          )}
        >
          {o.text}
        </button>
      ))}
    </div>
  );
}
