'use client';

import type { ReactNode, RefObject } from 'react';
import { IconPrint } from '@/components/icons';
import { LawFold, ReviewLabel } from '@/components/tools/review-banner';
import { Button, ButtonLink } from '@/components/ui/button';
import { CallButton } from '@/components/ui/call-button';
import { Card } from '@/components/ui/card';
import { LinkList, type LinkItem } from '@/components/ui/link-list';
import {
  ALWAYS,
  CARDS,
  NEW_LAW_SOURCES,
  OUTCOMES,
  SCENARIO_GUIDES,
  type OptionCard,
  type Scenario,
} from '@/data/options';
import { useT } from '@/i18n/client';

export interface Answers {
  what?: Scenario;
  when?: 'after' | 'before' | 'unsure';
  safe?: 'yes' | 'no' | 'skip';
  posture?: 'act' | 'understand';
}

export function Outcome({
  answers,
  locale,
  links,
  danger,
  heading,
  onRestart,
}: {
  answers: Answers;
  locale: string;
  links: Record<string, LinkItem>;
  danger: ReactNode;
  heading: RefObject<HTMLHeadingElement | null>;
  onRestart: () => void;
}) {
  const t = useT('options');
  const common = useT('common');
  const what = answers.what ?? 'unsure';
  const when = answers.when ?? 'unsure';
  const ids = [...OUTCOMES[what]];
  // "Just want to understand": that card leads. Same size and style either way.
  if (answers.posture === 'understand') ids.sort((a, b) => Number(b === 'notDeciding') - Number(a === 'notDeciding'));
  const newLaw = (c: OptionCard) => c.sources?.some((s) => NEW_LAW_SOURCES.includes(s)) ?? false;
  const list = (routes: string[]) => routes.flatMap((r) => (links[r] ? [links[r]] : []));
  const guides = list(SCENARIO_GUIDES[what] ?? []);

  return (
    <>
      <h1 ref={heading} tabIndex={-1} className="title-page outline-none">
        {t('outcome.title')}
      </h1>
      <p className="text-[17px]">{t(`context.${what}`)}</p>
      {danger}
      <p>{t('outcome.lede')}</p>
      <ReviewLabel />
      {ids.some((id) => newLaw(CARDS[id])) && <p className="text-ink-soft">{t(`regime.${when}`)}</p>}

      {ids.map((id) => {
        const card: OptionCard = CARDS[id];
        const law = `cards.${id}.law`;
        return (
          <Card key={id} as="section" variant="strong" className="flex flex-col gap-2.5 break-inside-avoid">
            <p className="text-[15px] font-semibold text-accent-deep">{t(`cards.${id}.tag`)}</p>
            <h2 className="title-section">{t(`cards.${id}.title`)}</h2>
            <p>{t(`cards.${id}.body`)}</p>
            {card.call?.map((h) => <CallButton key={h} id={h} />)}
            {card.near && (
              <ButtonLink href={`/${locale}/map/?type=${card.near}`} variant="outline" data-noprint>
                {common(`guide.near.${card.near}`)}
              </ButtonLink>
            )}
            {card.links && <LinkList items={list(card.links)} />}
            {card.sources && (
              <LawFold
                title={t('outcome.law')}
                text={when !== 'after' && newLaw(card) ? `${t(law)} ${t('outcome.oldNumbers')}` : t(law)}
                sources={card.sources}
              />
            )}
          </Card>
        );
      })}

      {guides.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="title-section">{t('outcome.guides')}</h2>
          <LinkList items={guides} />
        </section>
      )}
      <section className="flex flex-col gap-2" data-noprint>
        <h2 className="title-section">{t('outcome.more')}</h2>
        <LinkList items={list(ALWAYS)} />
      </section>
      <div className="flex flex-wrap gap-2" data-noprint>
        <Button
          className="flex-1"
          onClick={() => {
            document.querySelectorAll('details').forEach((d) => (d.open = true));
            window.print();
          }}
        >
          <IconPrint size={19} />
          {t('print')}
        </Button>
        <Button variant="outline" className="flex-1" onClick={onRestart}>
          {t('startOver')}
        </Button>
      </div>
    </>
  );
}
