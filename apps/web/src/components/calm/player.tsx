'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { GetHelpLink } from '@/components/layout/get-help';
import { Button } from '@/components/ui/button';
import { useT } from '@/i18n/client';
import {
  at,
  elapsedMs,
  pauseClock,
  resumeClock,
  startClock,
  type ExerciseId,
  type Moment,
} from '@/lib/breathing';
import { cn } from '@/lib/cn';
import { IconPause, IconPlay, IconSound, IconVibrate } from './icons';
import { Picture, type Look } from './picture';
import type { Sound } from './sound';
import { TalkRow } from './talk';

// The form loads sound from this same file, so one saved file covers both offline.
export { createSound } from './sound';

export interface Run {
  /** New for every start, so the player begins afresh. */
  id: number;
  exercise: ExerciseId;
  /** Left out for panic: no time limit. */
  minutes?: number;
  skipHolds: boolean;
  panic: boolean;
  look: Look;
}

export interface PlayerProps {
  locale: string;
  run: Run | null;
  sound: Sound | null;
  soundOn: boolean;
  volume: number;
  onVolume(volume: number): void;
  vibration: boolean;
  /** Left out where the device cannot vibrate. */
  onVibration?: (on: boolean) => void;
  onAgain(): void;
  onPanic(): void;
  onClose(finished: boolean): void;
}

export default function Player({ run, ...props }: PlayerProps) {
  return run ? createPortal(<Screen key={run.id} run={run} {...props} />, document.body) : null;
}

const onMotionChange = (notify: () => void) => {
  const query = window.matchMedia('(prefers-reduced-motion: reduce)');
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
};
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Only what changes the words on screen, so React redraws about once a second. */
const sameWords = (a: Moment, b: Moment) =>
  a.phaseIndex === b.phaseIndex &&
  a.count === b.count &&
  a.cycle === b.cycle &&
  a.finished === b.finished &&
  Math.ceil((a.msLeft ?? 0) / 1000) === Math.ceil((b.msLeft ?? 0) / 1000);

/** Keeps the screen on, where the browser allows it. */
function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let over = false;
    const request = () => {
      if (document.visibilityState !== 'visible') return;
      navigator.wakeLock.request('screen').then(
        (l) => {
          if (over) void l.release();
          else lock = l;
        },
        () => {},
      );
    };
    request();
    document.addEventListener('visibilitychange', request);
    return () => {
      over = true;
      document.removeEventListener('visibilitychange', request);
      void lock?.release().catch(() => {});
    };
  }, [on]);
}

/** Makes everything except the player unreachable while it is open. */
function useFullScreen(root: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const others = [...document.body.children].filter((el): el is HTMLElement => el instanceof HTMLElement && el !== root.current && !el.inert);
    others.forEach((el) => (el.inert = true));
    document.documentElement.dataset.immersive = '';
    document.body.style.overflow = 'hidden';
    return () => {
      others.forEach((el) => (el.inert = false));
      delete document.documentElement.dataset.immersive;
      document.body.style.overflow = '';
    };
  }, [root]);
}

function Screen({
  locale,
  run,
  sound,
  soundOn,
  volume,
  onVolume,
  vibration,
  onVibration,
  onAgain,
  onPanic,
  onClose,
}: PlayerProps & { run: Run }) {
  const t = useT('calm');
  const common = useT('common');
  const options = { minutes: run.minutes, skipHolds: run.skipHolds };
  const root = useRef<HTMLDivElement>(null);
  const stop = useRef<HTMLButtonElement>(null);
  const again = useRef<HTMLButtonElement>(null);
  const clock = useRef(startClock(performance.now()));
  const [paused, setPaused] = useState(false);
  const [muted, setMuted] = useState(false);
  const [moment, setMoment] = useState(() => at(run.exercise, 0, options));
  const [said, setSaid] = useState<string[]>([]);
  const still = useSyncExternalStore(onMotionChange, reducedMotion, () => false);

  const { finished, phase } = moment;
  const playing = !paused && !finished;
  const name = t(`exercises.${run.exercise}.name`);
  const word = t(`exercises.${run.exercise}.steps.${phase.key}`);
  const lines = t.keys('panic.lines');
  // One line per breath, in order, round and round.
  const line = run.panic ? t(`panic.lines.${lines[(moment.breath - 1) % lines.length]}`) : '';

  useFullScreen(root);
  useWakeLock(playing);

  const level = useCallback(
    () => at(run.exercise, elapsedMs(clock.current, performance.now()), { minutes: run.minutes, skipHolds: run.skipHolds }).level,
    [run],
  );

  // The words. A late or sleeping timer only delays them: the clock is the truth.
  useEffect(() => {
    if (!playing) return;
    const tick = () => {
      const next = at(run.exercise, elapsedMs(clock.current, performance.now()), {
        minutes: run.minutes,
        skipHolds: run.skipHolds,
      });
      sound?.breathe(next.level);
      setMoment((prev) => (sameWords(prev, next) ? prev : next));
    };
    const timer = setInterval(tick, 100);
    document.addEventListener('visibilitychange', tick);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', tick);
    };
  }, [playing, run, sound]);

  const loud = playing && soundOn && !muted ? volume : 0;
  useEffect(() => {
    sound?.level(loud);
  }, [sound, loud]);
  useEffect(() => () => sound?.level(0), [sound]);

  // Short at each step, double when the round starts again.
  const lastStep = useRef('0:1');
  useEffect(() => {
    const stepId = `${moment.phaseIndex}:${moment.cycle}`;
    if (stepId === lastStep.current) return;
    lastStep.current = stepId;
    if (vibration && !finished) navigator.vibrate?.(moment.phaseIndex === 0 ? [40, 80, 40] : 40);
  }, [moment, vibration, finished]);

  useEffect(() => {
    (finished ? again : stop).current?.focus();
  }, [finished]);

  // For screen readers: the start, then each step. Never the count.
  const started = useRef(false);
  useEffect(() => {
    const say = () => {
      if (finished) return setSaid([t('player.announce.finished')]);
      const step = [t('player.announce.phase', { phase: word }), ...(line && phase.kind === 'in' ? [line] : [])];
      setSaid(started.current ? step : [t('player.announce.start', { exercise: name }), ...step]);
      started.current = true;
    };
    // A moment's wait, so the live region is in place before its first words.
    const wait = setTimeout(say, started.current ? 0 : 150);
    return () => clearTimeout(wait);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- say it once per step, not per render
  }, [moment.phaseIndex, moment.cycle, finished]);

  const toggle = () => {
    const now = performance.now();
    clock.current = paused ? resumeClock(clock.current, now) : pauseClock(clock.current, now);
    setPaused(!paused);
    setSaid([t(paused ? 'player.announce.resumed' : 'player.announce.paused')]);
  };

  const left = Math.ceil((moment.msLeft ?? 0) / 1000);
  const time = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  const big = 'min-h-[58px] !text-[18px]';
  const outline = '!border-ink-soft';
  const teal = 'bg-teal text-on-fill';

  return (
    <div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t('player.aria')}
      onKeyDown={(e) => e.key === 'Escape' && onClose(finished)}
      className="rise fixed inset-0 z-[60] flex flex-col items-center gap-2 overflow-y-auto overscroll-contain bg-teal-soft px-4 pb-4 pt-2.5 text-center text-ink lg:px-9 lg:pt-6"
    >
      <div className="flex w-full flex-none items-center">
        <GetHelpLink locale={locale} label={common('help.now')} shape="button" className="flex max-lg:h-[52px] max-lg:gap-2 max-lg:px-3.5 max-lg:text-[16px]" />
      </div>

      <div aria-live="polite" className="sr-only">
        {said.map((s) => (
          <p key={s}>{s}</p>
        ))}
      </div>

      {finished ? (
        <div className="rise flex w-full max-w-[420px] flex-1 flex-col justify-center gap-3">
          <h2 className="text-[32px] font-medium">{t('player.doneTitle')}</h2>
          <p className="mb-4 text-[18px] text-ink-soft">{t('player.doneText')}</p>
          <button ref={again} type="button" onClick={onAgain} className={cn('press flex-none rounded-pill font-bold', teal, big)}>
            {t('player.again')}
          </button>
          <Button variant="outline" onClick={() => onClose(true)} className={cn('flex-none', outline, big)}>
            {t('player.back')}
          </Button>
          <TalkRow className="mt-2" />
        </div>
      ) : (
        <>
          {!run.panic && (
            <div className="flex min-h-12 w-full max-w-[640px] flex-none flex-wrap items-center justify-between gap-x-3">
              <h2 className="font-sans text-[17px] font-bold">{name}</h2>
              <span className="tabular-nums text-ink-soft">{t('player.timeLeft', { time })}</span>
            </div>
          )}

          <Picture
            look={run.look}
            level={level}
            playing={playing}
            still={still}
            dots={phase.seconds}
            filled={moment.count}
          />

          <div className="min-h-[74px] flex-none">
            <p className="font-display text-[32px] font-medium leading-tight lg:text-[44px]">{word}</p>
            {run.panic ? (
              <p className="mt-1.5 text-[18px]">{line}</p>
            ) : (
              <p className="mt-0.5 text-[18px] tabular-nums text-ink-soft">
                {phase.kind === 'sense' ? t('player.takeTime') : t('player.count', { count: moment.count, total: phase.seconds })}
              </p>
            )}
          </div>
          <div className="flex flex-none flex-wrap items-center justify-center gap-x-5">
            <p className="text-ink-soft">{t('setup.stopDizzy')}</p>
            {soundOn && (
              <>
                <button type="button" onClick={() => setMuted(!muted)} className="flex min-h-12 items-center gap-2 font-semibold">
                  <IconSound />
                  {t(muted ? 'player.soundOff' : 'player.soundOn')}
                </button>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={volume}
                  aria-label={t('player.volume')}
                  onChange={(e) => onVolume(Number(e.target.value))}
                  className="h-12 w-32 accent-teal"
                />
              </>
            )}
            {onVibration && (
              <button type="button" onClick={() => onVibration(!vibration)} className="flex min-h-12 items-center gap-2 font-semibold">
                <IconVibrate />
                {t(vibration ? 'player.vibrationOn' : 'player.vibrationOff')}
              </button>
            )}
          </div>

          <div className="mt-auto flex w-full max-w-[640px] flex-none flex-col gap-2 lg:max-w-none lg:flex-row lg:items-center lg:justify-center lg:gap-4">
            <div className="flex gap-2 lg:gap-4">
              <button
                ref={stop}
                type="button"
                onClick={() => onClose(false)}
                className={cn('press flex flex-1 items-center justify-center gap-2.5 rounded-pill font-bold lg:w-[220px]', teal, big)}
              >
                <span aria-hidden className="h-[15px] w-[15px] rounded-[3px] bg-on-fill" />
                {t('player.stop')}
              </button>
              <Button variant="outline" onClick={toggle} className={cn('flex-1 lg:w-[220px]', outline, big)}>
                {paused ? <IconPlay /> : <IconPause />}
                {t(paused ? 'player.goOn' : 'player.pause')}
              </Button>
            </div>
            <TalkRow />
            {!run.panic && (
              <Button onClick={onPanic} className={cn('flex-none lg:px-8', big)}>
                {t('hub.panic')}
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
