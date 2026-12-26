import type { Metadata } from 'next';
import { PageShell } from '@/components/layout/page-shell';
import { IconChevronDown } from '@/components/icons';
import { CallButton } from '@/components/ui/call-button';
import { Card } from '@/components/ui/card';
import { ExternalLink } from '@/components/ui/external-link';
import type { CityPoint } from '@/components/unsafe/safe-places';
import { UnsafeActions } from '@/components/unsafe/unsafe-actions';
import { SOURCES } from '@/data/facts';
import { getCities, getPlaces } from '@/data/loaders';
import { pageI18n, pageMetadata } from '@/i18n/server';

type Props = { params: Promise<{ locale: string }> };

/** Middle of each city's police stations, to pick which list to load. */
function cityPoints(): CityPoint[] {
  return getCities().flatMap(({ id }) => {
    const spots = getPlaces(id).places.flatMap((p) =>
      p.type === 'police' && p.lat !== null && p.lng !== null ? [{ lat: p.lat, lng: p.lng }] : [],
    );
    if (!spots.length) return [];
    const mean = (key: 'lat' | 'lng') => Number((spots.reduce((sum, s) => sum + s[key], 0) / spots.length).toFixed(3));
    return [{ id, lat: mean('lat'), lng: mean('lng') }];
  });
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  // No title here: the browser tab and history stay neutral.
  return pageMetadata(pageI18n(locale, ['unsafe']), ['unsafe'], 'unsafe');
}

const STEPS = [
  { key: 'whatsappAndroid', help: 'helpWhatsapp', source: 'unsafeWhatsappAndroid' },
  { key: 'whatsappIphone', help: 'helpWhatsapp', source: 'unsafeWhatsappIphone' },
  { key: 'maps', help: 'helpMaps', source: 'unsafeMapsAndroid' },
] as const;

export default async function UnsafePage({ params }: Props) {
  const { locale } = await params;
  const i18n = pageI18n(locale, ['unsafe']);
  const t = i18n.t('unsafe');

  return (
    <PageShell i18n={i18n} page="unsafe" client={['unsafe']}>
      {/* No animation on this page, button presses included. */}
      <div className="still flex flex-col gap-2 lg:gap-4">
        <h1 className="title-page px-1 lg:px-0">{t('title')}</h1>
        <noscript>
          <p className="rounded-lg bg-accent-soft p-3">{t('noScript')}</p>
        </noscript>
        <div className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-4">
          <div className="flex flex-col gap-2 lg:gap-3">
            <section aria-label={t('emergencyAria')} className="lg:hidden">
              <CallButton id="emergency" variant="emergency" />
            </section>
            <Card
              variant="emergency"
              as="section"
              aria-label={t('emergencyAria')}
              className="hidden flex-1 flex-col justify-between gap-6 p-8 lg:flex"
            >
              <h2 className="font-sans text-[22px] font-semibold">{t('emergency')}</h2>
              <CallButton id="emergency" variant="hero" trouble />
            </Card>
            <CallButton id="women" variant="row" trouble={false} label={t('women')} className="hidden lg:block lg:ps-4 lg:[&_.call-number]:text-[58px]" />
          </div>

          <div className="flex min-w-0 flex-col gap-2 lg:gap-3">
            <UnsafeActions cities={cityPoints()} />
            <CallButton id="women" variant="row" trouble={false} label={t('women')} className="lg:hidden" />

            <Card as="section" variant="strong" className="flex flex-col gap-1.5 lg:flex-1 lg:justify-center lg:px-6">
              <h2 className="title-section">{t('live.title')}</h2>
              <p className="text-[17px] text-ink-soft">{t('live.body')}</p>
              <details className="fold">
                <summary className="flex min-h-16 items-center gap-2 font-bold text-accent-deep">
                  {t('live.show')}
                  <IconChevronDown size={18} strokeWidth={2.2} />
                </summary>
                {STEPS.map(({ key, help, source }) => (
                  <div key={key} className="pb-3">
                    <h3 className="text-[18px]">{t(`live.${key}.title`)}</h3>
                    <ol className="list-decimal space-y-1 py-1 ps-5">
                      {t.keys(`live.${key}.items`).map((item) => (
                        <li key={item}>{t(`live.${key}.items.${item}`)}</li>
                      ))}
                    </ol>
                    <ExternalLink href={SOURCES[source]!.url} className="inline-flex min-h-16 items-center underline">
                      {t(`live.${help}`)}
                    </ExternalLink>
                  </div>
                ))}
              </details>
            </Card>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
