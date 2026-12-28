'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { useT } from '@/i18n/client';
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
  const width = WIDTH[pick]!;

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
      <div aria-live="polite" className="flex flex-col gap-2 rounded-md bg-teal-soft p-3.5">
        <p>
          {t('size.startWith')}
          <span key={pick} className="rise block font-display text-[28px] font-semibold leading-tight">
            {t(`size.sizes.${SIZES[pick]}`)}
          </span>
        </p>
        <svg aria-hidden viewBox="0 0 314 44" className="mx-auto block h-auto w-full max-w-[420px]">
          <rect x="127" y="1.5" width="60" height="41" rx="8" strokeWidth="2" className="fill-surface stroke-line-control" />
          <rect x={157 - width / 2} y="6" width={width} height="32" rx="16" strokeWidth="2" className="fill-surface stroke-line-control" />
          <path d={`M${157 - width / 2 + 24} 18h${width - 48}M${157 - width / 2 + 24} 26h${width - 48}`} strokeWidth="2.5" strokeLinecap="round" className="stroke-teal" opacity="0.4" />
        </svg>
      </div>
      {/* "Go up a size" needs the order. */}
      <p className="font-semibold">{SIZES.map((size) => t(`size.sizes.${size}`)).join(' · ')}</p>
      <p>{t('size.guideNote')}</p>
      <p className="text-ink-soft">{t('size.note')}</p>
      <p className="text-[15px] text-ink-faint">{t('size.drawingNote')}</p>
    </Card>
  );
}
