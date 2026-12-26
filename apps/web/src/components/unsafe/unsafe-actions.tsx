'use client';

import { useRef, useState } from 'react';
import { useT } from '@/i18n/client';
import { IconChevronRight } from '@/components/icons';
import { cn } from '@/lib/cn';
import { getFix, type Fix, type LocationError } from '@/lib/location';
import { FakeCall } from './fake-call';
import { UnsafeIcon } from './icons';
import { SafePlaces, type CityPoint } from './safe-places';
import { SharePanel, type LocationState } from './share-panel';
import { HALF_OFF, HALF_TILE, WARM_TILE } from './styles';
import { useStopOnLeave } from './use-stop-on-leave';

export function UnsafeActions({ cities }: { cities: CityPoint[] }) {
  const t = useT('unsafe');
  const [sharing, setSharing] = useState(false);
  const [location, setLocation] = useState<LocationState>('idle');
  const [fix, setFix] = useState<Fix | null>(null);
  const [calling, setCalling] = useState(false);
  const [alarm, setAlarm] = useState<'off' | 'on' | 'failed'>('off');
  const alarmSound = useRef<HTMLAudioElement>(null);
  const ringSound = useRef<HTMLAudioElement>(null);

  const ask = () => {
    setLocation('asking');
    setFix(null);
    getFix().then(
      (f) => {
        setFix(f);
        setLocation('ready');
      },
      (e: LocationError) => setLocation(e),
    );
  };

  const stopAlarm = () => {
    alarmSound.current?.pause();
    setAlarm('off');
  };
  useStopOnLeave(stopAlarm);

  const toggleAlarm = () => {
    const sound = alarmSound.current;
    if (!sound) return;
    if (alarm === 'on') return stopAlarm();
    sound.volume = 1;
    sound.currentTime = 0;
    setAlarm('on');
    sound.play().catch(() => setAlarm('failed'));
  };

  return (
    <>
      <button
        type="button"
        aria-expanded={sharing}
        aria-controls="share-panel"
        onClick={() => {
          setSharing(!sharing);
          if (!sharing && location === 'idle') ask();
        }}
        className={cn(WARM_TILE, 'min-h-[100px]')}
      >
        <span className="flex-none text-accent-deep">
          <UnsafeIcon name="share" />
        </span>
        <span className="flex flex-1 flex-col">
          <span className="text-[19px] font-bold leading-tight lg:text-[24px]">{t('share.title')}</span>
          <span className="text-ink-soft">{t('share.note')}</span>
        </span>
        <IconChevronRight strokeWidth={2} className="hidden flex-none text-ink-soft lg:block" />
      </button>
      {/* Kept mounted when closed, so what she typed stays. */}
      <div hidden={!sharing} className="empty:hidden">
        {location !== 'idle' && <SharePanel state={location} fix={fix} onAsk={ask} />}
      </div>

      <SafePlaces fix={fix} cities={cities} />

      <div className="grid grid-cols-2 gap-2 lg:gap-3">
        <button type="button" aria-expanded={calling} aria-controls="fake-panel" onClick={() => setCalling(!calling)} className={HALF_OFF}>
          <span className="flex-none text-accent-deep">
            <UnsafeIcon name="call" className="h-[26px] w-[26px]" />
          </span>
          {t('fake.title')}
        </button>
        <button
          type="button"
          aria-pressed={alarm === 'on'}
          onClick={toggleAlarm}
          className={alarm === 'on' ? cn(HALF_TILE, 'border-accent-fill bg-accent-fill text-on-fill') : HALF_OFF}
        >
          <span className={cn('flex-none', alarm !== 'on' && 'text-accent-deep')}>
            <UnsafeIcon name="alarm" className="h-[26px] w-[26px]" />
          </span>
          {alarm === 'on' ? t('alarm.stop') : t('alarm.start')}
        </button>
      </div>
      <p role="status" className="px-1 font-semibold empty:hidden">
        {alarm === 'on' && t('alarm.hint')}
        {alarm === 'failed' && t('alarm.failed')}
      </p>
      <FakeCall id="fake-panel" open={calling} audio={ringSound} />

      <audio ref={alarmSound} src="/audio/alarm.wav" loop preload="auto" />
      <audio ref={ringSound} src="/audio/ring.wav" loop preload="auto" />
    </>
  );
}
