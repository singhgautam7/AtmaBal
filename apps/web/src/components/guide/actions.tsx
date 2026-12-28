import { ButtonLink, type ButtonVariant } from '@/components/ui/button';
import { CallButton } from '@/components/ui/call-button';
import { pageLink } from '@/components/ui/link-list';
import type { Action } from '@/data/guides/types';
import type { PageI18n } from '@/i18n/server';

/** Where a button goes and what it says. */
export function actionLink(i18n: PageI18n, a: Exclude<Action, { kind: 'call' }>) {
  const c = i18n.t('common');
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
}

/** The buttons of one block of a guide. */
export function Actions({ i18n, list, inCare }: { i18n: PageI18n; list?: Action[]; inCare?: boolean }) {
  if (!list?.length) return null;
  const c = i18n.t('common');
  const variant: ButtonVariant = inCare ? 'onEmergency' : 'outline';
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
        const { href, label } = actionLink(i18n, a);
        return (
          <ButtonLink key={i} href={href} variant={variant} className="min-h-[52px]">
            {label}
          </ButtonLink>
        );
      })}
    </div>
  );
}
