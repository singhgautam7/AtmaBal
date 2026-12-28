import Link from 'next/link';
import { Icon } from '@/components/icon';
import { IconChevronLeft, IconExt } from '@/components/icons';
import { List } from '@/components/guide/list';
import { ButtonLink } from '@/components/ui/button';
import { CallButton } from '@/components/ui/call-button';
import { Card } from '@/components/ui/card';
import { ExternalLink } from '@/components/ui/external-link';
import { Fold } from '@/components/ui/fold';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { NoteCard } from '@/components/ui/note-card';
import { PictureSteps, readSteps } from '@/components/ui/picture-steps';
import { SOURCES } from '@/data/facts';
import type { Action } from '@/data/guides/types';
import { splitNames, type OfficialSite } from '@/data/official';
import { formatDate } from '@/i18n/dates';
import type { PageI18n } from '@/i18n/server';
import { ComplaintHelper } from './complaint-helper';
import { OpenSite } from './open-site';
import { PlatformLinks } from './platform-links';

const card = 'rounded-lg border border-line-strong bg-surface px-4';

/** One website. On a computer, opening it, calls and read next move to a side column. */
export function OfficialSiteGuide({ i18n, site }: { i18n: PageI18n; site: OfficialSite }) {
  const t = i18n.t('official');
  const c = i18n.t('common');
  const at = `sites.${site.id}`;
  const hub = pageLink(i18n, 'official');

  const bold = (text: string) =>
    splitNames(text, site.buttons).map((part, i) =>
      i % 2 ? (
        <strong key={i} className="font-bold text-ink">
          {part}
        </strong>
      ) : (
        part
      ),
    );

  const steps = readSteps(t, { items: `${at}.steps`, art: site.stepArt, hideText: site.hideText }).map((row) => ({
    ...row,
    // StepRow says string, but the row only draws it, so bold parts are fine.
    text: row.text === undefined ? undefined : bold(row.text),
  }));

  const action = (a: Action, i: number) => {
    if (a.kind === 'call') return <CallButton key={i} id={a.id} />;
    const link =
      a.kind === 'page'
        ? pageLink(i18n, a.to)
        : a.kind === 'near'
          ? { href: `/${i18n.locale}/map/?type=${a.type}`, title: c(`guide.near.${a.type}`) }
          : { href: `/${i18n.locale}/official/${a.id}/`, title: c(`guide.official.${a.id}`) };
    return (
      <ButtonLink key={i} href={link.href} variant="outline">
        {link.title}
      </ButtonLink>
    );
  };

  const fallbackBody = (actions: Action[]) => (
    <div className="flex flex-col gap-3">
      <ul className="flex list-disc flex-col gap-1.5 ps-5">
        {t.keys(`${at}.fallbacks`).map((k) => (
          <li key={k}>{t(`${at}.fallbacks.${k}`)}</li>
        ))}
      </ul>
      {actions.map(action)}
      {site.fallbacks.some((a) => a.kind === 'page' && a.to === 'incident-log') && <p>{t('shared.fallbackPrint')}</p>}
    </div>
  );

  const siteCalls = site.fallbacks.filter((a) => a.kind === 'call');

  // Drawn twice: in the side column on a computer, in reading order on a phone.
  const danger = (className: string) => (
    <Card variant="emergency" className={`flex flex-col gap-2 ${className}`}>
      <p className="font-bold">{t('shared.danger')}</p>
      <CallButton id="emergency" />
    </Card>
  );
  const after = (className: string) => (
    <div className={`flex-col gap-4 ${className}`}>
      {siteCalls.length > 0 && <div className="flex flex-col gap-2">{siteCalls.map(action)}</div>}
      <section className="flex flex-col gap-2" data-noprint>
        <h2 className="title-section">{t('shared.relatedTitle')}</h2>
        <LinkList items={[...site.related, 'official'].map((r) => pageLink(i18n, r))} titlesOnly />
      </section>
    </div>
  );

  const extra = Object.entries(site.extraUrls);

  return (
    <article className="flex flex-col gap-4 text-[17px] lg:grid lg:grid-cols-[minmax(0,700px)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-12">
      <div className="flex flex-col gap-4">
        <Link
          href={hub.href}
          prefetch={false}
          data-noprint
          className="-my-2 flex min-h-12 items-center gap-1.5 self-start font-bold"
        >
          <IconChevronLeft size={17} strokeWidth={2.4} />
          {hub.title}
        </Link>
        <h1 className="title-guide">{c(`guide.official.${site.id}`)}</h1>
        <p className="text-[19px] lg:text-[21px]">{t(`${at}.purpose`)}</p>
        <p className="text-[15px] text-ink-faint">{t('shared.checked', { date: formatDate(i18n.lang, site.stepsCheckedOn) })}</p>
        {danger('lg:hidden')}
        {site.images && (
          <NoteCard
            title={t.has('shared.under18Label') ? t('shared.under18Label') : undefined}
            art="no-copy"
            actions={<CallButton id="child" />}
          >
            <p>{t('shared.under18')}</p>
          </NoteCard>
        )}
        <div className={card}>
          {/* Open where the list says who the site is for: that is a condition, not a tip. */}
          <Fold open={t.has(`${at}.ready.who`)} title={t('shared.readyTitle')} icon={<Icon name="check" size={24} />}>
            <ul className="flex list-disc flex-col gap-1.5 ps-5">
              {t.keys(`${at}.ready`).map((k) => (
                <li key={k}>{t(`${at}.ready.${k}`)}</li>
              ))}
            </ul>
          </Fold>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-[52px]">
        <OpenSite
          url={site.url}
          calls={
            <div className="flex flex-col gap-2">
              <CallButton id="emergency" />
              {siteCalls.map(action)}
            </div>
          }
          // Shown again, open, when she says the site did not open.
          fallbacks={
            <Card as="section" variant="warm" className="flex flex-col gap-3">
              <h2 className="title-section">{t('shared.fallbackTitle')}</h2>
              {fallbackBody(site.fallbacks)}
            </Card>
          }
        />
        {danger('max-lg:hidden')}
        {after('hidden lg:flex')}
      </div>

      <div className="flex flex-col gap-4 lg:col-start-1">
        <section className="flex flex-col gap-2">
          <h2 className="title-section">{t('shared.stepsTitle')}</h2>
          <PictureSteps rows={steps} numbered />
        </section>
        <Card as="section" variant="strong" className="flex flex-col gap-3">
          <h2 className="title-section">{t('shared.cannotTitle')}</h2>
          <List
            t={t}
            path={`${at}.cannot`}
            icons={Object.fromEntries(t.keys(`${at}.cannot`).map((k) => [`cannot.${k}`, 'no' as const]))}
            at="cannot"
            size={20}
          />
        </Card>
        <div className={card}>
          {site.id === 'cybercrime' && (
            <Fold title={t('helper.title')} icon={<Icon name="letter" size={24} />}>
              <ComplaintHelper />
            </Fold>
          )}
          <h2 className="border-b border-line pb-1 pt-3 font-sans text-[15px] font-bold text-ink-faint">
            {t('shared.problemsTitle')}
          </h2>
          {t.keys(`${at}.problems`).map((k) => (
            <Fold key={k} title={t(`${at}.problems.${k}.q`)}>
              <p>{t(`${at}.problems.${k}.a`)}</p>
            </Fold>
          ))}
          <div className="border-b border-line" data-noprint>
            <Fold title={t('shared.troubleTitle')}>
              <p>{t('shared.troubleIntro')}</p>
              <ul className="mt-2 flex list-disc flex-col gap-1.5 ps-5">
                {t.keys('shared')
                  .filter((k) => /^try[A-Z]/.test(k))
                  .map((k) => (
                    <li key={k}>{t(`shared.${k}`)}</li>
                  ))}
              </ul>
            </Fold>
          </div>
          <Fold title={t('shared.fallbackTitle')}>{fallbackBody(site.fallbacks.filter((a) => a.kind !== 'call'))}</Fold>
          <Fold title={t('shared.safetyTitle')}>
            <ul className="flex list-disc flex-col gap-1.5 ps-5">
              {t.keys('shared')
                .filter((k) => /^safety[A-Z]/.test(k) && k !== 'safetyTitle')
                .map((k) => (
                  <li key={k}>{t(`shared.${k}`)}</li>
                ))}
            </ul>
          </Fold>
          {site.id === 'stopncii' && <PlatformLinks i18n={i18n} />}
          {extra.length > 0 && (
            <Fold title={t('shared.linksTitle')}>
              <ul>
                {extra.map(([key, url]) => (
                  <li key={key}>
                    <ExternalLink href={url} className="flex min-h-12 items-center justify-between gap-3 font-semibold text-ink">
                      {t(`${at}.links.${key}`)}
                      <IconExt size={17} className="flex-none text-ink-faint" />
                    </ExternalLink>
                  </li>
                ))}
              </ul>
            </Fold>
          )}
          <Fold title={t('shared.sourcesTitle')}>
            <ul className="list-disc ps-5 text-ink-soft">
              {site.sources.map((id) => (
                <li key={id} className="py-3">
                  <ExternalLink href={SOURCES[id]!.url} className="py-[13px] text-ink-soft underline underline-offset-4">
                    {SOURCES[id]!.title}
                  </ExternalLink>
                </li>
              ))}
            </ul>
          </Fold>
        </div>
        {after('flex lg:hidden')}
      </div>
    </article>
  );
}
