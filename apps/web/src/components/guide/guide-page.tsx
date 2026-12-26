import Link from 'next/link';
import type { ReactNode } from 'react';
import { IconChevronLeft, IconQuestion } from '@/components/icons';
import { PageShell } from '@/components/layout/page-shell';
import { ButtonLink, type ButtonVariant } from '@/components/ui/button';
import { CallButton } from '@/components/ui/call-button';
import { Card } from '@/components/ui/card';
import { ExternalLink } from '@/components/ui/external-link';
import { Fold } from '@/components/ui/fold';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { ShareRow } from '@/components/ui/share-row';
import { SOURCES } from '@/data/facts';
import { namespacesFor } from '@/data/guides';
import type { Action, Guide, GuideBlock } from '@/data/guides/types';
import { formatDate } from '@/i18n/dates';
import type { PageI18n } from '@/i18n/server';
import { cn } from '@/lib/cn';
import { EXTRAS } from './extras';
import { List } from './list';

const ORDER: GuideBlock[] = ['now', 'sections', 'care', 'doctor', 'extra', 'more'];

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
 * A guide from its data and text. Phone order: answer, do this now, care,
 * doctor, questions, share, sources, next. On a computer, care, doctor, share
 * and next move to a side column.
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

  const actions = (at: string, inCare = false): ReactNode => {
    const list = guide.actions?.[at];
    if (!list?.length) return null;
    const variant: ButtonVariant = inCare ? 'onEmergency' : 'outline';
    const button = (a: Exclude<Action, { kind: 'call' }>) => {
      if (a.kind === 'near') {
        return {
          href: `/${i18n.locale}/map/?type=${a.type}`,
          label: a.type === 'hospital' ? c('guide.hospital') : c(`guide.near.${a.type}`),
        };
      }
      if (a.kind === 'official') {
        return { href: `/${i18n.locale}/official/${a.id}/`, label: c(`guide.official.${a.id}`) };
      }
      const link = pageLink(i18n, a.to);
      return { href: link.href, label: link.title };
    };
    return (
      <div className="flex flex-col gap-2" data-noprint>
        {list.map((a, i) => {
          if (a.kind === 'call') {
            return a.id === 'mental' ? (
              <div key={i} className="text-ink">
                <CallButton id={a.id} variant="row" label={c('guide.talk')} />
              </div>
            ) : (
              <CallButton key={i} id={a.id} />
            );
          }
          const { href, label } = button(a);
          return (
            <ButtonLink key={i} href={href} variant={variant} className="min-h-[52px]">
              {label}
            </ButtonLink>
          );
        })}
      </div>
    );
  };

  const box = (block: 'now' | 'care' | 'doctor') => {
    if (!t.has(`${base}.${block}`)) return null;
    const heading = t.has(`${base}.${block}.title`) ? t(`${base}.${block}.title`) : c(`guide.${block}`);
    return (
      <Card
        key={block}
        as="section"
        variant={block === 'now' ? 'warm' : block === 'care' ? 'emergency' : 'outlined'}
        className="flex flex-col gap-3.5"
      >
        <h2 className="title-section">{heading}</h2>
        <List t={t} path={`${base}.${block}.items`} numbered={block === 'now'} />
        {block === 'doctor' && t.has(`${base}.doctor.talk`) && <p>{t(`${base}.doctor.talk`)}</p>}
        {actions(block, block === 'care')}
      </Card>
    );
  };

  const block = (name: GuideBlock): ReactNode => {
    switch (name) {
      case 'now':
      case 'care':
      case 'doctor':
        return box(name);
      case 'sections':
        return t.keys(`${base}.sections`).map((k) => {
          const at = `${base}.sections.${k}`;
          return (
            <section key={k} className={cn('flex flex-col gap-3', guide.warmSections && 'card rounded-lg bg-accent-soft')}>
              <h2 className="title-section">{t(`${at}.title`)}</h2>
              {t.has(`${at}.body`) && <p className="text-[17px]">{t(`${at}.body`)}</p>}
              {t.has(`${at}.items`) && <List t={t} path={`${at}.items`} />}
              {actions(`section:${k}`)}
            </section>
          );
        });
      case 'extra':
        return extra ? <extra.Component key="extra" i18n={i18n} guide={guide} /> : null;
      case 'more': {
        const keys = t.keys(`${base}.more`);
        if (!keys.length) return null;
        return (
          <section key="more" className="flex flex-col gap-3">
            <h2 className="title-section">{c('guide.more')}</h2>
            <Card variant="strong" className="py-1">
              {keys.map((k, i) => (
                <Fold key={k} open={i === 0} title={t(`${base}.more.${k}.q`)}>
                  <p>{t(`${base}.more.${k}.a`)}</p>
                </Fold>
              ))}
            </Card>
          </section>
        );
      }
    }
  };

  // care and doctor sit together (side column on a computer); the rest keeps its order.
  const order = guide.order ?? ORDER;
  const urgent = (b: GuideBlock) => b === 'care' || b === 'doctor';
  const at = order.findIndex(urgent);
  const before = at < 0 ? order : order.slice(0, at);
  const after = at < 0 ? [] : order.slice(at).filter((b) => !urgent(b));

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
        <LinkList items={next} />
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
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2 text-ink-soft">
            <span className="inline-flex items-center gap-[7px] rounded-[6px] border-[1.5px] border-dashed border-ink-faint py-[5px] ps-2 pe-[11px] text-[15px] font-semibold leading-snug">
              <IconQuestion size={17} strokeWidth={1.8} className="flex-none" />
              {c(`guide.review${reviewer}${level}`)}
            </span>
            <span>{c('guide.minutes', { minutes: guide.minutes })}</span>
          </div>
          {before.map(block)}
        </div>

        <div className="flex flex-col gap-4 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:pt-[52px]">
          {order.filter(urgent).map(block)}
          {share('max-lg:hidden')}
          {readNext('hidden lg:flex')}
        </div>

        <div className="flex flex-col gap-4 lg:col-start-1">
          {after.map(block)}
          {actions('end')}
          {share('lg:hidden')}
          <section className="flex flex-col gap-2 border-t border-line-strong pt-4 text-ink-soft">
            <h2 className="font-sans text-[17px] font-bold text-ink">{c('guide.sources')}</h2>
            <ul className="list-disc ps-5">
              {sources.map((s) => (
                <li key={s.url}>
                  <ExternalLink href={s.url} className="inline-block py-1 align-top text-ink-soft underline underline-offset-4">
                    {s.title}
                  </ExternalLink>
                </li>
              ))}
            </ul>
            {checked && (
              <p>
                {c('guide.sourcesDate', {
                  date: formatDate(i18n.lang, checked),
                })}
              </p>
            )}
            <Link
              href={`/${i18n.locale}/corrections/`}
              prefetch={false}
              data-noprint
              className="flex min-h-12 items-center self-start font-bold"
            >
              {c('guide.report')}
            </Link>
          </section>
          {readNext('flex lg:hidden')}
        </div>
      </article>
    </PageShell>
  );
}
