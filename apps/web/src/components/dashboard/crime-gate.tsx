'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { ButtonLink, Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { IconChevronRight, IconWind } from '@/components/icons';
import { useT } from '@/i18n/client';
import { CrimeDashboard, type DashboardProps } from './crime-dashboard';

/** Kept in memory only: the note is back after a reload, and nothing is saved on her device. */
let passed = false;

const BUTTON = 'min-h-[58px] flex-[1_1_220px] border-[1.5px] text-[18px]';

/** "Before you look" comes first, however she got here. */
export function CrimeGate(props: DashboardProps) {
  const t = useT('crime');
  const [open, setOpen] = useState(passed);
  const top = useRef<HTMLDivElement>(null);
  const pressed = useRef(false);

  useEffect(() => {
    if (!pressed.current) return;
    window.scrollTo(0, 0);
    top.current?.focus({ preventScroll: true });
  }, [open]);

  if (open) {
    return (
      <div ref={top} tabIndex={-1} className="rise outline-none">
        <CrimeDashboard {...props} />
      </div>
    );
  }
  return (
    <div className="mx-auto flex max-w-[720px] flex-col gap-3 text-[18px] leading-normal lg:gap-5 lg:pt-7">
      <Card variant="calm" as="section" className="flex flex-col gap-3.5 px-5 py-6 lg:gap-5 lg:px-11 lg:py-10">
        <IconWind size={32} strokeWidth={1.6} className="text-teal lg:size-10" />
        <h1 className="title-page">{t('gate.title')}</h1>
        <p>{t('gate.what')}</p>
        <p>{t('gate.permission')}</p>
        <div className="mt-1.5 flex flex-wrap gap-3">
          <ButtonLink href={`/${props.locale}/calm/`} className={`${BUTTON} border-teal !bg-teal`}>
            <IconWind size={21} strokeWidth={1.8} />
            {t('gate.calm')}
          </ButtonLink>
          <Button
            variant="outline"
            className={`${BUTTON} !bg-surface`}
            onClick={() => {
              passed = true;
              pressed.current = true;
              setOpen(true);
            }}
          >
            {t('gate.show')}
            <IconChevronRight strokeWidth={2} />
          </Button>
        </div>
      </Card>
      <p className="flex flex-wrap items-center gap-x-1.5 text-[17px] text-ink-soft">
        {t('gate.happened')}
        <Link href={`/${props.locale}/options/`} prefetch={false} className="inline-flex min-h-12 items-center font-bold">
          {t('gate.options')}
        </Link>
      </p>
    </div>
  );
}
