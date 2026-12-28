'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button, ButtonLink } from '@/components/ui/button';
import { CallButton } from '@/components/ui/call-button';
import { Card } from '@/components/ui/card';
import { useT } from '@/i18n/client';
import { assess } from '@/lib/self-check';

/** One question per step. A "get care" answer ends it at once. In memory only. */
export function SelfCheckSteps({
  locale,
  links,
  art,
}: {
  locale: string;
  links: ReactNode;
  /** A finished picture for each question and each result, from the server. */
  art: Record<string, ReactNode>;
}) {
  const t = useT('periods');
  const c = useT('common');
  const questions = t.keys('check.questions');
  const [given, setGiven] = useState<string[]>([]);
  const answers = Object.fromEntries(given.map((a, i) => [questions[i]!, a]));
  const { level, told } = assess(answers);
  const done = level === 'care' || given.length === questions.length;

  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [given.length]);
  const go = (next: string[]) => {
    moved.current = true;
    setGiven(next);
  };

  const back = given.length > 0 && (
    <Button variant="text" className="self-start px-0" onClick={() => go(given.slice(0, -1))}>
      {t('check.back')}
    </Button>
  );

  if (!done) {
    const question = questions[given.length]!;
    const at = `check.questions.${question}`;
    return (
      <div key={given.length} className="rise flex flex-col gap-3">
        {given.length === 0 && <p className="text-[19px]">{t('check.intro')}</p>}
        <div className="flex items-center gap-3.5 lg:gap-5">
          {art[question]}
          <div className="flex min-w-0 flex-1 flex-col">
            <p className="text-ink-soft">{t('check.step', { step: given.length + 1, total: questions.length })}</p>
            <h2 ref={heading} tabIndex={-1} className="title-section">
              {t(`${at}.q`)}
            </h2>
          </div>
        </div>
        {t.keys(`${at}.a`).map((a) => (
          <Button
            key={`${given.length}-${a}`}
            variant="outline"
            className="min-h-14 justify-start rounded-md bg-surface text-start font-semibold"
            onClick={() => go([...given, a])}
          >
            {t(`${at}.a.${a}`)}
          </Button>
        ))}
        {back}
      </div>
    );
  }

  return (
    <div key="result" className="rise flex flex-col gap-4">
      <Card variant={level === 'care' ? 'emergency' : level === 'doctor' ? 'outlined' : 'calm'} className="flex flex-col gap-3">
        <div className="flex items-center gap-3.5">
          {art[level]}
          <h2 ref={heading} tabIndex={-1} className="title-card min-w-0 flex-1">
            {t(`check.results.${level}.title`)}
          </h2>
        </div>
        <p className="text-[17px]">{t(`check.results.${level}.body`)}</p>
        {level === 'care' && (
          <>
            <CallButton id="emergency" variant="hero" />
            <ButtonLink href={`/${locale}/map/?type=hospital`} variant="onEmergency">
              {c('guide.hospital')}
            </ButtonLink>
          </>
        )}
      </Card>
      {told.length > 0 && (
        <section className="flex flex-col gap-2">
          <h3 className="title-section">{t('check.youTold')}</h3>
          <ul className="list-disc ps-5 text-[17px]">
            {told.map((r) => (
              <li key={r.question}>{t(`check.questions.${r.question}.told.${r.answer}`)}</li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-ink-soft">{t('check.limits')}</p>
      {links}
      <div className="flex flex-wrap items-center gap-4">
        <Button variant="outline" onClick={() => go([])}>
          {t('check.again')}
        </Button>
        {back}
      </div>
    </div>
  );
}
