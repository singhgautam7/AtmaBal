import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { PageShell } from '@/components/layout/page-shell';
import { BackLink } from '@/components/periods/back-link';
import { PrintButton } from '@/components/periods/print-button';
import { SheetStyle } from '@/components/periods/sheet-style';
import { pageI18n, pageMetadata } from '@/i18n/server';

const NAMESPACES = ['periods'];
const CODES = ['spotting', 'light', 'medium', 'heavy'] as const;
const DAYS = Array.from({ length: 31 }, (_, i) => i + 1);
const CELL = 'border-s border-t border-line-strong';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NAMESPACES);
  const t = i18n.t('meta');
  return pageMetadata(i18n, NAMESPACES, 'periods/diary', {
    title: t('pages.periods/diary.title'),
    description: t('pages.periods/diary.description'),
  });
}

export default async function DiaryPage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const i18n = pageI18n(locale, NAMESPACES);
  const t = i18n.t('periods');

  return (
    <PageShell i18n={i18n} page="periods/diary">
      <SheetStyle />
      <div className="mx-auto flex max-w-[800px] flex-col gap-3.5 print:gap-2.5">
        <BackLink i18n={i18n} />
        <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <div>
            <h1 className="title-guide">{t('diary.title')}</h1>
            <p className="text-ink-soft">{t('diary.intro')}</p>
          </div>
          <p className="flex w-52 items-end gap-2">
            {t('diary.month')}
            <span className="h-7 flex-1 border-b-[1.5px] border-line-control" />
          </p>
        </header>
        <PrintButton label={t('diary.print')} />
        <div className="grid gap-2 border-t border-line-strong pt-2.5 sm:grid-cols-2 sm:gap-6">
          <p>{t('diary.bleedingKey')}</p>
          <p>{t('diary.painKey')}</p>
        </div>
        <div className="overflow-x-auto print:overflow-visible" tabIndex={0} role="region" aria-label={t('diary.tableAria')}>
          <table className="w-full min-w-[640px] border-collapse border border-line-control leading-tight print:min-w-0">
            <thead>
              <tr className="bg-accent-soft text-[15px]">
                {(['day', 'bleeding', 'pain', 'took', 'missed', 'mood'] as const).map((column, i) => (
                  <th
                    key={column}
                    scope="col"
                    className={`border-s border-line-strong px-2 py-1.5 ${['w-12', 'w-32', 'w-14', '', 'w-24', ''][i]}`}
                  >
                    {t(`diary.columns.${column}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {DAYS.map((day) => (
                <tr key={day} className="h-7 print:h-[24px]">
                  <th scope="row" className={`${CELL} text-[15px]`}>
                    {day}
                  </th>
                  <td className={`${CELL} px-2 text-[14px] text-ink-soft`}>
                    <span className="flex justify-around">
                      {CODES.map((code) => (
                        <span key={code}>{t(`diary.codes.${code}`)}</span>
                      ))}
                    </span>
                  </td>
                  <td className={CELL} />
                  <td className={CELL} />
                  <td className={`${CELL} text-center`}>
                    <span className="inline-block h-[13px] w-[13px] rounded-[3px] border-[1.5px] border-line-control align-middle" />
                  </td>
                  <td className={CELL} />
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className="flex justify-between gap-6 text-ink-soft">
          <span>{t('diary.bring')}</span>
          <span className="whitespace-nowrap">{t('diary.brand')}</span>
        </footer>
      </div>
    </PageShell>
  );
}
