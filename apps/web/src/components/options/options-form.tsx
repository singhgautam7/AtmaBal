'use client';

import { useEffect, useRef, useState } from 'react';
import { IconChevronLeft } from '@/components/icons';
import { ReviewLabel } from '@/components/tools/review-banner';
import { Button, ButtonLink } from '@/components/ui/button';
import { CallButton } from '@/components/ui/call-button';
import { Card } from '@/components/ui/card';
import type { LinkItem } from '@/components/ui/link-list';
import { SCENARIOS } from '@/data/options';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { Outcome, type Answers } from './outcome';

const WHEN = ['after', 'before', 'unsure'] as const;
const SAFE = ['yes', 'no', 'skip'] as const;
const POSTURE = ['act', 'understand'] as const;
const STEPS = 4;

type Props = { locale: string; links: Record<string, LinkItem> };

/** Four questions, then options. Answers live in React state only. */
export function OptionsForm({ locale, links }: Props) {
  const t = useT('options');
  const common = useT('common');
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState<Answers>({});
  const done = step > STEPS;
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Screen readers and keyboards follow to the new question.
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [step]);
  const go = (to: number) => {
    moved.current = true;
    setStep(to);
  };

  const radios = <K extends keyof Answers>(key: K, ids: readonly NonNullable<Answers[K]>[], label: string) => (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="sr-only">{label}</legend>
      {ids.map((id) => (
        <label
          key={id}
          className={cn(
            'press flex min-h-[56px] cursor-pointer items-center gap-3 rounded-lg border px-4 py-2 text-[17px] font-semibold leading-snug',
            answers[key] === id ? 'border-accent-fill bg-accent-soft' : 'border-line-control bg-surface',
          )}
        >
          <input
            type="radio"
            name={key}
            autoComplete="off"
            checked={answers[key] === id}
            onChange={() => setAnswers((a) => ({ ...a, [key]: id }))}
            className="h-5 w-5 flex-none accent-accent"
          />
          {t(`${key}.${id}`)}
        </label>
      ))}
    </fieldset>
  );

  const danger = answers.safe === 'no' && (
    <Card variant="emergency" as="section" className="flex flex-col gap-3" data-noprint>
      <h2 className="title-section">{t('danger.title')}</h2>
      <p>{t('danger.body')}</p>
      <CallButton id="emergency" />
      <ButtonLink href={`/${locale}/calm/`} variant="onEmergency">
        {t('danger.calm')}
      </ButtonLink>
    </Card>
  );

  const ready = step === 1 ? answers.what : step === 2 ? answers.when : step === 4 ? answers.posture : true;

  return (
    <div className="mx-auto flex max-w-[700px] flex-col gap-4">
      {step > 1 && (
        <button
          type="button"
          data-noprint
          onClick={() => go(step - 1)}
          className="-my-2 flex min-h-12 items-center gap-1.5 self-start font-bold"
        >
          <IconChevronLeft size={17} strokeWidth={2.4} />
          {t('back')}
        </button>
      )}

      {!done ? (
        <div key={step} className="rise flex flex-col gap-4">
          {step === 1 && (
            <>
              <h1 className="title-page">{t('title')}</h1>
              <p className="text-[17px]">{t('intro')}</p>
              <ReviewLabel />
            </>
          )}
          <p className="text-ink-soft">{t('stepOf', { current: step, total: STEPS })}</p>
          <h2 ref={heading} tabIndex={-1} className="title-section outline-none">
            {t(`step${step}.title`)}
          </h2>
          <p>{t(`step${step}.help`)}</p>
          {step === 1 && radios('what', SCENARIOS, t('step1.title'))}
          {step === 2 && radios('when', WHEN, t('step2.title'))}
          {step === 3 && radios('safe', SAFE, t('step3.title'))}
          {step === 3 && danger}
          {step === 4 && radios('posture', POSTURE, t('step4.title'))}
          <Button disabled={!ready} onClick={() => go(step + 1)}>
            {step === STEPS ? t('seeOptions') : t('continue')}
          </Button>
          <p className="text-ink-soft">{common('privacy.typing')}</p>
        </div>
      ) : (
        <Outcome
          answers={answers}
          locale={locale}
          links={links}
          danger={danger}
          heading={heading}
          onRestart={() => {
            setAnswers({});
            go(1);
          }}
        />
      )}
    </div>
  );
}
