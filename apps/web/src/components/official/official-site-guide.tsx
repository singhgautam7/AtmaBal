import { CallButton } from '@/components/ui/call-button';
import { ButtonLink } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ExternalLink } from '@/components/ui/external-link';
import { Fold } from '@/components/ui/fold';
import { LinkList, pageLink } from '@/components/ui/link-list';
import { SOURCES } from '@/data/facts';
import type { Action } from '@/data/guides/types';
import type { OfficialSite } from '@/data/official';
import { formatDate } from '@/i18n/dates';
import type { PageI18n } from '@/i18n/server';
import { ComplaintHelper } from './complaint-helper';
import { OpenSite } from './open-site';
import { PlatformLinks } from './platform-links';

export function OfficialSiteGuide({ i18n, site }: { i18n: PageI18n; site: OfficialSite }) {
  const t = i18n.t('official');
  const c = i18n.t('common');
  const at = `sites.${site.id}`;

  const list = (group: 'cannot' | 'ready' | 'steps', title: string) => (
    <section className="flex flex-col gap-3">
      <h2 className="title-section">{t(`shared.${title}`)}</h2>
      {group === 'steps' ? (
        <ol className="flex list-decimal flex-col gap-2 ps-6">
          {t.keys(`${at}.${group}`).map((k) => (
            <li key={k}>{t(`${at}.${group}.${k}`)}</li>
          ))}
        </ol>
      ) : (
        <ul className="flex list-disc flex-col gap-1.5 ps-5">
          {t.keys(`${at}.${group}`).map((k) => (
            <li key={k}>{t(`${at}.${group}.${k}`)}</li>
          ))}
        </ul>
      )}
    </section>
  );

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

  // Shown on the page, and again when she says the site did not open.
  const fallbacks = (
    <Card as="section" variant="warm" className="flex flex-col gap-3">
      <h2 className="title-section">{t('shared.fallbackTitle')}</h2>
      <ul className="flex list-disc flex-col gap-1.5 ps-5">
        {t.keys(`${at}.fallbacks`).map((k) => (
          <li key={k}>{t(`${at}.fallbacks.${k}`)}</li>
        ))}
      </ul>
      {site.fallbacks.map(action)}
      {site.fallbacks.some((a) => a.kind === 'page' && a.to === 'incident-log') && <p>{t('shared.fallbackPrint')}</p>}
    </Card>
  );

  const calls = (
    <div className="flex flex-col gap-2">
      <CallButton id="emergency" />
      {site.fallbacks.map((a) => (a.kind === 'call' ? <CallButton key={a.id} id={a.id} /> : null))}
    </div>
  );

  const extra = Object.entries(site.extraUrls);

  return (
    <div className="mx-auto flex w-full max-w-[700px] flex-col gap-5 text-[17px]">
      <h1 className="title-guide">{c(`guide.official.${site.id}`)}</h1>
      <p className="text-[19px]">{t(`${at}.purpose`)}</p>
      <Card variant="emergency" className="flex flex-col gap-2">
        <p className="font-bold">{t('shared.danger')}</p>
        <CallButton id="emergency" />
      </Card>
      {site.images && <Card variant="outlined"><p className="font-bold">{t('shared.under18')}</p></Card>}
      <OpenSite url={site.url} calls={calls} fallbacks={fallbacks} />
      {list('cannot', 'cannotTitle')}
      {list('ready', 'readyTitle')}
      {site.id === 'cybercrime' && <ComplaintHelper />}
      {list('steps', 'stepsTitle')}
      <section className="flex flex-col gap-3">
        <h2 className="title-section">{t('shared.problemsTitle')}</h2>
        <Card variant="strong" className="py-0.5">
          {t.keys(`${at}.problems`).map((k) => (
            <Fold key={k} title={t(`${at}.problems.${k}.q`)}>
              <p>{t(`${at}.problems.${k}.a`)}</p>
            </Fold>
          ))}
        </Card>
      </section>
      {fallbacks}
      {site.id === 'stopncii' && <PlatformLinks i18n={i18n} />}
      {extra.length > 0 && (
        <section className="flex flex-col gap-2">
          <h2 className="title-section">{t('shared.linksTitle')}</h2>
          <ul>
            {extra.map(([key, url]) => (
              <li key={key}>
                <ExternalLink href={url} className="flex min-h-12 items-center font-semibold underline underline-offset-4">
                  {t(`${at}.links.${key}`)}
                </ExternalLink>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="flex flex-col gap-2">
        <h2 className="title-section">{t('shared.safetyTitle')}</h2>
        <ul className="flex list-disc flex-col gap-1.5 ps-5">
          {t.keys('shared')
            .filter((k) => /^safety[A-Z]/.test(k) && k !== 'safetyTitle')
            .map((k) => (
              <li key={k}>{t(`shared.${k}`)}</li>
            ))}
        </ul>
      </section>
      <section className="flex flex-col gap-2">
        <h2 className="title-section">{t('shared.relatedTitle')}</h2>
        <LinkList items={[...site.related, 'official'].map((r) => pageLink(i18n, r))} />
      </section>
      <section className="border-t border-line-strong pt-4 text-ink-soft">
        <h2 className="font-sans text-[17px] font-bold text-ink">{t('shared.sourcesTitle')}</h2>
        <ul className="list-disc ps-5">
          {site.sources.map((id) => (
            <li key={id}>
              <ExternalLink href={SOURCES[id]!.url} className="inline-block py-1 align-top underline underline-offset-4">
                {SOURCES[id]!.title}
              </ExternalLink>
            </li>
          ))}
        </ul>
        <p>
          {t('shared.checked', {
            date: formatDate(i18n.lang, site.stepsCheckedOn),
          })}
        </p>
      </section>
    </div>
  );
}
