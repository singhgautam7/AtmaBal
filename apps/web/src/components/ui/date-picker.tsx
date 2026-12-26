'use client';

import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { IconChevronLeft, IconChevronRight } from '@/components/icons';
import { useLang, useT } from '@/i18n/client';
import { formatDate } from '@/i18n/dates';
import { addDays, addMonths, monthDays } from '@/lib/calendar';
import { cn } from '@/lib/cn';
import { PopSheet } from './pop-sheet';

const KEYS: Record<string, (iso: string) => string> = {
  ArrowLeft: (d) => addDays(d, -1),
  ArrowRight: (d) => addDays(d, 1),
  ArrowUp: (d) => addDays(d, -7),
  ArrowDown: (d) => addDays(d, 7),
  PageUp: (d) => addMonths(d, -1),
  PageDown: (d) => addMonths(d, 1),
};
const FLIP: Record<string, string> = { ArrowLeft: 'ArrowRight', ArrowRight: 'ArrowLeft' };
const ARROW = 'press flex h-12 w-12 flex-none items-center justify-center rounded-pill text-accent-deep disabled:opacity-30';

/** A date up to `max`, both 'YYYY-MM-DD'. Arrow keys move by day and week, Page Up and Down by month. */
export function DatePicker({
  label,
  value,
  max,
  onChange,
}: {
  label: string;
  value: string;
  max: string;
  onChange: (iso: string) => void;
}) {
  const t = useT('common');
  const lang = useLang();
  const id = useId();
  const [open, setOpen] = useState(false);
  /** The day the keyboard is on. Its month is the one shown. */
  const [cursor, setCursor] = useState(value || max);
  const days = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLButtonElement>(null);
  const follow = useRef(false);

  const say = (iso: string, options: Intl.DateTimeFormatOptions) =>
    formatDate(lang, iso, { ...options, timeZone: 'UTC' });
  const month = cursor.slice(0, 7);
  const move = (to: string) => setCursor(to > max ? max : to);

  // Focus follows the keyboard, and lands on a day when the calendar opens.
  useEffect(() => {
    if (!open || !follow.current) return;
    follow.current = false;
    days.current?.querySelector<HTMLElement>(`[data-day="${cursor}"]`)?.focus();
  }, [open, cursor]);

  const onKeyDown = (e: KeyboardEvent) => {
    // Right-to-left pages show tomorrow on the left.
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const key = rtl ? (FLIP[e.key] ?? e.key) : e.key;
    if (!KEYS[key] || !(e.target as HTMLElement).dataset.day) return;
    e.preventDefault();
    follow.current = true;
    move(KEYS[key]!(cursor));
  };

  return (
    <div className="flex flex-col gap-1">
      <span id={`${id}-label`} className="text-ink-soft">
        {label}
      </span>
      <button
        ref={field}
        id={`${id}-field`}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-labelledby={`${id}-label ${id}-field`}
        onClick={() => {
          follow.current = true;
          setCursor(value || max);
          setOpen(true);
        }}
        className={cn(
          'flex min-h-[52px] w-full items-center justify-between gap-3 rounded-md border-[1.5px] bg-paper px-3.5 text-start text-[17px]',
          open ? 'border-accent-fill' : 'border-line-control',
          value ? 'font-semibold text-ink' : 'text-ink-soft',
        )}
      >
        {value ? say(value, { dateStyle: 'long' }) : t('date.choose')}
        <svg
          aria-hidden
          width="21"
          height="21"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="flex-none text-accent-deep"
        >
          <path d="M6 5.5h12a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7.500a2 2 0 0 1 2-2zM4 10.500h16M8.500 3.500v4M15.500 3.500v4" />
        </svg>
      </button>

      <PopSheet open={open} onClose={() => setOpen(false)} anchor={field} label={label}>
        <div ref={days} onKeyDown={onKeyDown}>
          <div className="flex items-center justify-between">
            <button type="button" aria-label={t('date.previous')} onClick={() => move(addMonths(cursor, -1))} className={ARROW}>
              <IconChevronLeft strokeWidth={2.2} />
            </button>
            <p aria-live="polite" className="title-section">
              {say(cursor, { month: 'long', year: 'numeric' })}
            </p>
            <button
              type="button"
              aria-label={t('date.next')}
              disabled={month >= max.slice(0, 7)}
              onClick={() => move(addMonths(cursor, 1))}
              className={ARROW}
            >
              <IconChevronRight strokeWidth={2.2} />
            </button>
          </div>
          <div aria-hidden className="grid grid-cols-7 pb-1 text-center text-[14px] font-semibold text-ink-faint">
            {/* 4 January 2026 is a Sunday. */}
            {Array.from({ length: 7 }, (_, i) => (
              <span key={i}>{say(addDays('2026-01-04', i), { weekday: 'short' })}</span>
            ))}
          </div>
          <div key={month} className="rise grid grid-cols-7 gap-y-1">
            {monthDays(cursor).map((day, i) =>
              day === null ? (
                <span key={`blank-${i}`} />
              ) : (
                <button
                  key={day}
                  type="button"
                  data-day={day}
                  tabIndex={day === cursor ? 0 : -1}
                  disabled={day > max}
                  aria-pressed={day === value}
                  aria-current={day === max ? 'date' : undefined}
                  aria-label={say(day, { dateStyle: 'full' })}
                  onClick={() => {
                    onChange(day);
                    setOpen(false);
                  }}
                  className={cn(
                    'mx-auto flex aspect-square w-full max-w-11 items-center justify-center rounded-pill border-2 text-[16px] tabular-nums',
                    day === value
                      ? 'border-accent-fill bg-accent-fill font-bold text-on-fill'
                      : day > max
                        ? 'border-transparent text-ink-faint opacity-50'
                        : cn('font-medium text-ink hover:bg-accent-soft', day === max ? 'border-teal' : 'border-transparent'),
                  )}
                >
                  {Number(day.slice(8))}
                </button>
              ),
            )}
          </div>
        </div>
      </PopSheet>
    </div>
  );
}
