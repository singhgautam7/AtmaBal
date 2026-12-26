import type { Metadata } from 'next';
import { setRequestLocale } from 'next-intl/server';
import { PageShell } from '@/components/layout/page-shell';
import { BackLink } from '@/components/periods/back-link';
import { PrintButton } from '@/components/periods/print-button';
import { SheetStyle } from '@/components/periods/sheet-style';
import type { T } from '@/i18n/translate';
import { pageI18n, pageMetadata } from '@/i18n/server';

const NAMESPACES = ['periods'];
const LINE =
  'h-10 w-full min-w-0 rounded-none border-0 border-b-[1.5px] border-line-control bg-transparent px-0.5 font-semibold text-ink print:h-8';
const HEADING = 'title-section mb-1.5';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const i18n = pageI18n((await params).locale, NAMESPACES);
  const t = i18n.t('meta');
  return pageMetadata(i18n, NAMESPACES, 'periods/doctor-note', {
    title: t('pages.periods/doctor-note.title'),
    description: t('pages.periods/doctor-note.description'),
  });
}

function Field({ label }: { label: string }) {
  return (
    <label className="flex min-w-0 flex-col justify-end leading-snug text-ink-soft">
      {label}
      <input type="text" autoComplete="off" className={LINE} />
    </label>
  );
}

function Checks({ t, path, keys }: { t: T; path: string; keys: readonly string[] }) {
  return keys.map((k) => (
    <label key={k} className="flex min-h-12 items-center gap-2 print:min-h-[26px]">
      <input type="checkbox" autoComplete="off" className="h-[18px] w-[18px] flex-none accent-[var(--accent-deep)]" />
      {t(`${path}.${k}`)}
    </label>
  ));
}

export default async function DoctorNotePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);
  const i18n = pageI18n(locale, NAMESPACES);
  const t = i18n.t('periods');
  const fields = (path: string, keys: readonly string[]) => keys.map((k) => <Field key={k} label={t(`${path}.${k}`)} />);
  const writing = (rows: number) => (
    <textarea
      rows={rows}
      autoComplete="off"
      className="block w-full resize-none border-0 bg-transparent p-0 font-semibold text-ink"
    />
  );

  return (
    <PageShell i18n={i18n} page="periods/doctor-note">
      <SheetStyle />
      <div className="mx-auto flex max-w-[800px] flex-col gap-4 print:gap-3">
        <BackLink i18n={i18n} />
        <header>
          <h1 className="title-guide">{t('note.title')}</h1>
          <p className="text-ink-soft">{t('note.intro')}</p>
          <p className="text-ink-soft" data-noprint>
            {t('note.private')}
          </p>
        </header>
        <div className="grid gap-3 sm:grid-cols-[1fr_90px_170px] sm:gap-6">{fields('note', ['name', 'age', 'date'])}</div>
        <label className="block rounded-md bg-accent-soft px-4 py-3 print:border print:border-line-strong">
          <span className="title-section block">{t('note.help')}</span>
          {writing(2)}
        </label>
        <section>
          <h2 className={HEADING}>{t('note.periods.title')}</h2>
          <div className="grid gap-3 sm:grid-cols-4 sm:gap-5">
            {fields('note.periods', ['last', 'usual', 'lasts', 'pads'])}
          </div>
        </section>
        <section>
          <h2 className={HEADING}>{t('note.pain.title')}</h2>
          <div className="grid gap-3 sm:grid-cols-[150px_1fr_1fr] sm:gap-5">
            {fields('note.pain', ['worst', 'where', 'helps'])}
          </div>
          <div role="group" aria-label={t('note.pain.whenAria')} className="mt-2 flex flex-wrap items-center gap-x-6">
            <span className="text-ink-soft">{t('note.pain.when')}</span>
            <Checks t={t} path="note.pain" keys={['before', 'during', 'after', 'between']} />
          </div>
        </section>
        <section>
          <h2 className={HEADING}>{t('note.happens.title')}</h2>
          <div className="grid sm:grid-cols-2 sm:gap-x-6">
            <Checks t={t} path="note.happens" keys={['between', 'skip', 'clots', 'faint', 'pee', 'missing']} />
          </div>
          <div className="mt-2 grid gap-3 sm:grid-cols-2 sm:gap-5">
            {fields('note.happens', ['medicines', 'allergies'])}
          </div>
        </section>
        <section>
          <h2 className={HEADING}>{t('note.questions.title')}</h2>
          {(['one', 'two', 'three'] as const).map((k) => (
            <input key={k} type="text" autoComplete="off" aria-label={t(`note.questions.${k}`)} className={LINE} />
          ))}
        </section>
        <label className="block rounded-md border border-line-control px-4 py-2.5">
          <span className="title-section block">{t('note.doctor.title')}</span>
          <span className="block text-ink-soft">{t('note.doctor.hint')}</span>
          {writing(3)}
        </label>
        <PrintButton label={t('note.print')} />
        <p className="text-end text-ink-soft">{t('note.brand')}</p>
      </div>
    </PageShell>
  );
}
