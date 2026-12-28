import type { ReactNode } from 'react';

const CHOICE =
  'flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-pill px-1 text-center font-semibold leading-tight';

/**
 * "For me" or "For a parent". Two radios and CSS, so both sides are in the page
 * and the switch works without JavaScript. Print shows both.
 */
export function ParentSwitch({
  label,
  me,
  parent,
}: {
  label: string;
  me: { text: string; content: ReactNode };
  parent: { text: string; content: ReactNode };
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-3">
      <input type="radio" name="who" id="who-me" defaultChecked className="peer/me sr-only" />
      <input type="radio" name="who" id="who-parent" className="peer/parent sr-only" />
      <div
        data-noprint
        className="flex rounded-[28px] bg-teal-soft p-1 peer-checked/me:[&>label:first-child]:bg-teal peer-checked/me:[&>label:first-child]:font-bold peer-checked/me:[&>label:first-child]:text-on-fill peer-checked/parent:[&>label:last-child]:bg-teal peer-checked/parent:[&>label:last-child]:font-bold peer-checked/parent:[&>label:last-child]:text-on-fill peer-focus-visible/me:[&>label:first-child]:outline-2 peer-focus-visible/me:[&>label:first-child]:outline-ink peer-focus-visible/parent:[&>label:last-child]:outline-2 peer-focus-visible/parent:[&>label:last-child]:outline-ink"
      >
        <label htmlFor="who-me" className={CHOICE}>
          {me.text}
        </label>
        <label htmlFor="who-parent" className={CHOICE}>
          {parent.text}
        </label>
      </div>
      <div className="peer-checked/parent:hidden print:block!">{me.content}</div>
      <div className="hidden peer-checked/parent:block print:block">{parent.content}</div>
    </div>
  );
}
