import Link from 'next/link';
import type { ReactNode } from 'react';
import { Art, ArtTile } from '@/components/art/art';
import { Icon } from '@/components/icon';
import { IconChevronLeft } from '@/components/icons';
import { PageShell } from '@/components/layout/page-shell';
import { Card } from '@/components/ui/card';
import { ExternalLink } from '@/components/ui/external-link';
import { Fold } from '@/components/ui/fold';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { NoteCard } from '@/components/ui/note-card';
import { PictureChoice } from '@/components/ui/picture-choice';
import { PictureSteps, readSteps } from '@/components/ui/picture-steps';
import { CallButton } from '@/components/ui/call-button';
import { ShareRow } from '@/components/ui/share-row';
import { SOURCES } from '@/data/facts';
import { HELPLINES } from '@/data/helplines';
import { namespacesFor } from '@/data/guides';
import type { Action, Block, FoldPath, Guide } from '@/data/guides/types';
import { formatDate } from '@/i18n/dates';
import type { PageI18n } from '@/i18n/server';
import { actionLink, Actions } from './actions';
import { EXTRAS } from './extras';
import { RefusedPath, SayCard } from './fir-refused';
import { List } from './list';

const parentOf = (slug: string) => (slug.includes('/') ? slug.split('/')[0]! : 'guides');

/** Text files a guide page needs. Pass to pageI18n. */
export function guideNamespaces(guide: Guide): string[] {
  const pages = Object.values(guide.actions ?? {})
    .flat()
    .flatMap((a) => (a?.kind === 'page' ? [a.to] : []));
  return [
    ...new Set([
      guide.ns,
      ...namespacesFor([...guide.next, ...pages, parentOf(guide.slug)]),
      ...(EXTRAS[guide.slug]?.ns ?? []),
    ]),
  ];
}

/**
 * A guide from its data and text, in the order of `guide.order`. On a computer,
 * care, doctor, share and next move to a side column.
 */
export function GuidePage({ i18n, guide }: { i18n: PageI18n; guide: Guide }) {
  const c = i18n.t('common');
  const t = i18n.t(guide.ns);
  const base = `guides.${guide.key}`;
  const extra = EXTRAS[guide.slug];
  const title = t(`${base}.title`);
  const answer = t(`${base}.answer`);
  const firstList = ['now', 'care', 'doctor'].find((b) => t.has(`${base}.${b}.items`));
  const sources = guide.sources.flatMap((id) => (SOURCES[id] ? [SOURCES[id]] : []));
  const checked = sources.map((s) => s.checkedOn).sort().at(-1);
  const level = { none: 'None', official: 'Official', expert: 'Expert' }[guide.review];
  const reviewer = guide.reviewer === 'doctor' ? 'Doctor' : 'Lawyer';
  const parent = pageLink(i18n, parentOf(guide.slug));
  const next = guide.next.map((route) => pageLink(i18n, route));
  const playAgain = c.has('guide.playAgain') ? c('guide.playAgain') : i18n.borrow('calm', 'player.again');

  const actions = (at: string, inCare = false) => <Actions i18n={i18n} list={guide.actions?.[at]} inCare={inCare} />;

  /** Does any item of this list have a picture? */
  const pictured = (at: string) => t.keys(`${base}.${at}.items`).some((k) => guide.art?.[`${at}.${k}`]);

  const steps = (at: string, only?: string[]) =>
    readSteps(t, { items: `${base}.${at}.items`, art: guide.art, hideText: guide.hideText, only });

  /**
   * A picture list with its buttons. A call goes into the step that says its
   * number, so the number is not on the page twice; the rest stay underneath.
   */
  const stepsWithActions = (at: string, act: string, props: { only?: string[]; numbered?: boolean; play?: boolean }) => {
    const { only, ...rest } = props;
    const list = guide.actions?.[act] ?? [];
    const said = (key: string, number: string) =>
      new RegExp(`(?<!\\d)${number}(?!\\d)`).test(t(`${base}.${at}.items.${key}`));
    const rows = steps(at, only);
    const home = new Map<Action, string>(
      list.flatMap((a) => {
        const row = a.kind === 'call' && rows.find((r) => said(r.key, HELPLINES[a.id].number));
        return row ? [[a, row.key] as const] : [];
      }),
    );
    return (
      <>
        <PictureSteps
          {...rest}
          playAgain={playAgain}
          rows={rows.map((row) => {
            const calls = list.filter((a) => home.get(a) === row.key);
            return calls.length
              ? { ...row, action: calls.map((a) => a.kind === 'call' && <CallButton key={a.id} id={a.id} variant="step" />) }
              : row;
          })}
        />
        <Actions i18n={i18n} list={list.filter((a) => !home.has(a))} />
      </>
    );
  };

  const now = () => {
    if (!t.has(`${base}.now`)) return null;
    const own = t.has(`${base}.now.title`) ? t(`${base}.now.title`) : c('guide.now');
    // "Do this now" over numbered steps says nothing new, and the path shows the station's name itself.
    const quiet = own === c('guide.now') || guide.order.includes('path');
    const only = guide.order.includes('say') ? t.keys(`${base}.now.items`).filter((k) => k !== 'say') : undefined;
    return (
      <section key="now" className="flex flex-col gap-2">
        <h2 className={quiet ? 'sr-only' : 'title-section'}>{own}</h2>
        {stepsWithActions('now', 'now', { only, numbered: !guide.unnumbered, play: guide.play })}
      </section>
    );
  };

  /** The items of `now` as links to the pages of its buttons. */
  const choices = () => (
    <section key="choices" className="flex flex-col gap-3">
      {t.has(`${base}.now.title`) && <h2 className="title-section">{t(`${base}.now.title`)}</h2>}
      <ul role="list" className="flex flex-col gap-3">
        {steps('now').map((row) => {
          const to = guide.actions?.now?.find((a) => a.kind === 'page' && a.to.split('/').at(-1) === row.key);
          if (!to || to.kind !== 'page') return null;
          return (
            <li key={row.key}>
              <PictureChoice
                row
                href={actionLink(i18n, to).href}
                picture={row.art && <ArtTile name={row.art} size="choice" />}
                title={row.label ?? row.text!}
                text={row.label ? row.text : undefined}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );

  const urgentBox = (block: 'care' | 'doctor') => {
    if (!t.has(`${base}.${block}`)) return null;
    const heading = t.has(`${base}.${block}.title`) ? t(`${base}.${block}.title`) : c(`guide.${block}`);
    const care = block === 'care';
    return (
      <Card key={block} as="section" variant={care ? 'emergency' : 'outlined'} className="flex flex-col gap-3.5">
        <h2 className="title-section">{heading}</h2>
        <List
          t={t}
          path={`${base}.${block}.items`}
          icons={guide.icons}
          at={block}
          iconClass="text-current"
          size={26}
        />
        {!care && t.has(`${base}.doctor.talk`) && <p>{t(`${base}.doctor.talk`)}</p>}
        {actions(block, care)}
      </Card>
    );
  };

  /** An open section: pictures, icons, a note, or a plain list. */
  const section = (key: string) => {
    const short = `sections.${key}`;
    const at = `${base}.${short}`;
    const heading = t(`${at}.title`);
    const body = t.has(`${at}.body`) && <p>{t(`${at}.body`)}</p>;
    const items = `${at}.items`;
    const list = <List t={t} path={items} icons={guide.icons} at={short} />;

    if (!t.has(items)) {
      return (
        <NoteCard key={short} title={heading} art={guide.art?.[short]} actions={actions(`section:${key}`)}>
          {body}
        </NoteCard>
      );
    }
    const icons = t.keys(items).some((k) => guide.icons?.[`${short}.${k}`]);
    return icons ? (
      <Card key={short} as="section" variant="strong" className="flex flex-col gap-3">
        <h2 className="title-section">{heading}</h2>
        {body}
        {list}
        {actions(`section:${key}`)}
      </Card>
    ) : (
      <section key={short} className="flex flex-col gap-2">
        <h2 className="title-section">{heading}</h2>
        {body}
        {pictured(short) ? (
          stepsWithActions(short, `section:${key}`, {})
        ) : (
          <>
            {list}
            {actions(`section:${key}`)}
          </>
        )}
      </section>
    );
  };

  const fold = (path: FoldPath) => {
    const [kind, key] = path.split('.') as ['sections' | 'more', string];
    const at = `${base}.${path}`;
    const name = guide.icons?.[path];
    const icon = name && <Icon name={name} size={24} />;
    if (kind === 'more') {
      return (
        <Fold key={path} icon={icon} title={t(`${at}.q`)}>
          <p>{t(`${at}.a`)}</p>
        </Fold>
      );
    }
    return (
      <Fold key={path} icon={icon} title={t(`${at}.title`)}>
        <div className="flex flex-col gap-3">
          {t.has(`${at}.body`) && <p>{t(`${at}.body`)}</p>}
          {t.has(`${at}.items`) && <List t={t} path={`${at}.items`} icons={guide.icons} at={path} />}
          {actions(`section:${key}`)}
        </div>
      </Fold>
    );
  };

  const folds = (
    <div key="folds" className="rounded-lg border border-line-strong bg-surface px-4">
      {guide.folds.map(fold)}
      <Fold title={c('guide.sources')}>
        <div className="flex flex-col gap-2 text-ink-soft">
          <ul className="list-disc ps-5">
            {sources.map((s) => (
              <li key={s.url} className="py-3">
                <ExternalLink href={s.url} className="py-[13px] text-ink-soft underline underline-offset-4">
                  {s.title}
                </ExternalLink>
              </li>
            ))}
          </ul>
          {checked && <p>{c('guide.sourcesDate', { date: formatDate(i18n.lang, checked) })}</p>}
          <Link
            href={`/${i18n.locale}/corrections/`}
            prefetch={false}
            data-noprint
            className="flex min-h-12 items-center self-start font-bold"
          >
            {c('guide.report')}
          </Link>
        </div>
      </Fold>
    </div>
  );

  const block = (name: Block): ReactNode => {
    switch (name) {
      case 'now':
        return now();
      case 'care':
      case 'doctor':
        return urgentBox(name);
      case 'extra':
        return extra ? <extra.Component key="extra" i18n={i18n} guide={guide} /> : null;
      case 'topic':
        return guide.topic ? (
          <Art key="topic" cover name={guide.topic} className="h-[140px] w-full rounded-lg lg:h-[240px]" />
        ) : null;
      case 'say':
        return <SayCard key="say" i18n={i18n} guide={guide} />;
      case 'path':
        return <RefusedPath key="path" i18n={i18n} guide={guide} />;
      case 'choices':
        return choices();
      case 'end':
        return <Actions key="end" i18n={i18n} list={guide.actions?.end} />;
      case 'folds':
        return folds;
      default: {
        const [kind, key] = name.split('.') as ['sections' | 'more', string];
        if (kind === 'sections') return section(key);
        return (
          <NoteCard key={name} title={t(`${base}.${name}.q`)}>
            <p>{t(`${base}.${name}.a`)}</p>
          </NoteCard>
        );
      }
    }
  };

  // care and doctor sit together (side column on a computer); the rest keeps its order.
  const urgent = (b: Block) => b === 'care' || b === 'doctor';
  const at = guide.order.findIndex(urgent);
  const before = at < 0 ? guide.order : guide.order.slice(0, at);
  const after = at < 0 ? [] : guide.order.slice(at).filter((b) => !urgent(b));

  const share = (className: string) => (
    <ShareRow
      className={className}
      title={title}
      answer={answer}
      list={firstList ? t.keys(`${base}.${firstList}.items`).map((k) => t(`${base}.${firstList}.items.${k}`)) : []}
    />
  );
  const readNext = (className: string) =>
    next.length > 0 && (
      <nav aria-label={c('guide.next')} className={`flex-col gap-2.5 ${className}`} data-noprint>
        <h2 className="title-section">{c('guide.next')}</h2>
        <LinkList items={next} titlesOnly />
      </nav>
    );

  return (
    <PageShell i18n={i18n} page={guide.slug} client={extra ? [guide.ns, ...(extra.ns ?? [])] : []}>
      <article className="flex flex-col gap-4 lg:grid lg:grid-cols-[minmax(0,700px)_minmax(0,1fr)] lg:grid-rows-[auto_auto_1fr] lg:items-start lg:gap-x-12">
        <div className="flex flex-col gap-4">
          <Link
            href={parent.href}
            prefetch={false}
            data-noprint
            className="-my-2 flex min-h-12 items-center gap-1.5 self-start font-bold"
          >
            <IconChevronLeft size={17} strokeWidth={2.4} />
            {parent.title}
          </Link>
          <h1 className="title-guide">{title}</h1>
          <p className="text-[19px] lg:text-[21px]">{answer}</p>
          <p className="text-[15px] text-ink-faint">{c(`guide.review${reviewer}${level}`)}</p>
          {before.map(block)}
        </div>

        <div className="flex flex-col gap-4 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:pt-[52px]">
          {guide.order.filter(urgent).map(block)}
          {share('max-lg:hidden')}
          {readNext('hidden lg:flex')}
        </div>

        <div className="flex flex-col gap-4 lg:col-start-1">
          {after.map(block)}
          {share('lg:hidden')}
          {readNext('flex lg:hidden')}
        </div>
      </article>
    </PageShell>
  );
}
