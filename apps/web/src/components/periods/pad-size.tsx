'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { Segmented } from './segmented';

const SIZES = ['regular', 'large', 'xl', 'xxl'] as const;
/** Drawing widths only. They are not measurements. */
const WIDTH = [200, 230, 270, 300];
const FLOWS = ['light', 'medium', 'heavy'] as const;
const WEAR = ['day', 'night'] as const;

/** Light starts at Regular, Medium at Large, Heavy at Extra large; night is one up. */
export function PadSize() {
  const t = useT('periods');
  const [flow, setFlow] = useState<(typeof FLOWS)[number]>('medium');
  const [wear, setWear] = useState<(typeof WEAR)[number]>('day');
  const pick = Math.min(3, FLOWS.indexOf(flow) + (wear === 'night' ? 1 : 0));

  return (
    <Card as="section" variant="strong" className="flex flex-col gap-4">
      <h2 className="title-section">{t('size.title')}</h2>
      <div className="flex flex-col gap-2">
        <h3 className="font-sans text-[17px] font-bold">{t('size.flow.q')}</h3>
        <Segmented
          label={t('size.flow.q')}
          value={flow}
          onChange={setFlow}
          options={FLOWS.map((id) => ({ id, text: t(`size.flow.${id}`) }))}
        />
      </div>
      <div className="flex flex-col gap-2">
        <h3 className="font-sans text-[17px] font-bold">{t('size.wear.q')}</h3>
        <Segmented
          label={t('size.wear.q')}
          value={wear}
          onChange={setWear}
          options={WEAR.map((id) => ({ id, text: t(`size.wear.${id}`) }))}
        />
      </div>
      <p aria-live="polite" className="rounded-md bg-teal-soft p-3.5">
        {t('size.startWith')}
        <span key={pick} className="rise block font-display text-[28px] font-semibold leading-tight">
          {t(`size.sizes.${SIZES[pick]}`)}
        </span>
      </p>
      <ul className="flex flex-col gap-3">
        {SIZES.map((size, i) => (
          <li key={size} className="flex flex-col gap-1">
            <span className="font-bold">{t(`size.sizes.${size}`)}</span>
            <svg aria-hidden viewBox="0 0 314 44" className="block h-auto w-full max-w-[420px]">
              <rect x="127" y="1.5" width="60" height="41" rx="8" strokeWidth="2" className="fill-teal-soft stroke-teal" />
              <rect
                x={157 - WIDTH[i]! / 2}
                y="6"
                width={WIDTH[i]}
                height="32"
                rx="16"
                strokeWidth="2"
                className={cn('stroke-teal', i === pick ? 'fill-teal' : 'fill-teal-soft')}
              />
            </svg>
          </li>
        ))}
      </ul>
      <p>{t('size.guideNote')}</p>
      <p className="text-ink-soft">{t('size.note')}</p>
      <p className="text-[15px] text-ink-faint">{t('size.drawingNote')}</p>
    </Card>
  );
}
