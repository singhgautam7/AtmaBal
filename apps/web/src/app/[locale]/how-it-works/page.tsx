import type { Metadata } from 'next';
import { ArtTile } from '@/components/art/art';
import type { ArtName } from '@/components/art/pictures';
import { HowParts } from '@/components/guide/how-parts';
import { PageShell } from '@/components/layout/page-shell';
import { ReviewLabel, SourceList } from '@/components/tools/review-banner';
import { Fold } from '@/components/ui/fold';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { NoteCard } from '@/components/ui/note-card';
import { PictureSteps, readSteps } from '@/components/ui/picture-steps';
import { namespacesFor } from '@/data/guides';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };
const ROUTES = ['rights', 'complaint-letter', 'options'];
const NS = ['tools', ...namespacesFor(ROUTES)];

interface Walk {
  id: string;
  art: ArtName;
  sources: string[];
  /** Picture of each step, in the order shown. */
  steps: Record<string, ArtName>;
  /** A rule that is not a step: picture and sentence only. */
  also?: { key: string; art: ArtName };
  noteArt?: ArtName;
  /** Its pictures move once. */
  play?: boolean;
}

const PARTS: Walk[] = [
  {
    id: 'fir',
    art: 'fir',
    sources: ['safetyBnss'],
    steps: { tell: 'say-what-happened', woman: 'officer-writes', read: 'check-then-sign', copy: 'take-copy' },
    also: { key: 'area', art: 'another-area' },
    noteArt: 'bring-someone',
    play: true,
  },
  {
    id: 'exam',
    art: 'medical-exam',
    sources: ['safetyBnss', 'legalMohfw'],
    steps: { go: 'hospital', consent: 'yes-or-no', samples: 'sample', early: 'do-not-wash', support: 'two-chairs' },
  },
  {
    id: 'osc',
    art: 'one-stop-centre',
    sources: ['legalOsc', 'legalMission', 'legalLsa'],
    steps: {
      walk: 'open-door',
      listen: 'someone-listens',
      choose: 'pick-help',
      shelter: 'bed',
      cost: 'ask-cost',
    },
  },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return pageMetadata(pageI18n(locale, NS), NS, 'how-it-works');
}

export default async function HowItWorksPage({ params }: Props) {
  const i18n = pageI18n((await params).locale, NS);
  const t = i18n.t('tools');
  const c = i18n.t('common');
  const playAgain = c.has('guide.playAgain') ? c('guide.playAgain') : i18n.borrow('calm', 'player.again');

  const parts = PARTS.map(({ id, art, sources, steps, also, noteArt, play }) => ({
    id,
    title: t(`how.${id}.title`),
    picture: <ArtTile name={art} size="choice" />,
    body: (
      <>
        <h2 className="title-section">{t(`how.${id}.title`)}</h2>
        <p>{t(`how.${id}.body`)}</p>
        <PictureSteps
          rows={readSteps(t, { items: `how.${id}.steps`, art: steps, only: Object.keys(steps) })}
          numbered
          play={play}
          playAgain={playAgain}
        />
        {also && (
          <NoteCard art={also.art}>
            <p>{t(`how.${id}.steps.${also.key}`)}</p>
          </NoteCard>
        )}
        <NoteCard art={noteArt}>
          <p>{t(`how.${id}.note`)}</p>
        </NoteCard>
        <div className="rounded-lg border border-line-strong bg-surface px-4">
          <Fold title={t('law')}>
            <p>{t(`how.${id}.law`)}</p>
          </Fold>
          <Fold title={c('guide.sources')}>
            <SourceList sources={sources} />
          </Fold>
        </div>
      </>
    ),
  }));

  return (
    <PageShell i18n={i18n} page="how-it-works">
      <div className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,700px)_minmax(0,1fr)] lg:items-start lg:gap-x-12">
        <div className="flex min-w-0 flex-col gap-4">
          <h1 className="title-page">{t('how.title')}</h1>
          <p className="text-[17px]">{t('how.intro')}</p>
          <ReviewLabel />
          <HowParts parts={parts} />
        </div>
        <LinkList items={ROUTES.map((r) => pageLink(i18n, r))} />
      </div>
    </PageShell>
  );
}
