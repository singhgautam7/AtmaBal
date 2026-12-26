import Link from 'next/link';
import { IconChevronLeft } from '@/components/icons';
import type { PageI18n } from '@/i18n/server';

export function BackLink({ i18n }: { i18n: PageI18n }) {
  return (
    <Link
      href={`/${i18n.locale}/periods/`}
      prefetch={false}
      data-noprint
      className="-my-2 flex min-h-12 items-center gap-1.5 self-start font-bold"
    >
      <IconChevronLeft size={17} strokeWidth={2.4} />
      {i18n.t('periods')('hub.title')}
    </Link>
  );
}
