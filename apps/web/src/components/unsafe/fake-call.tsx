'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { useT } from '@/i18n/client';
import { cn } from '@/lib/cn';
import { ACTION, FIELD, PANEL } from './styles';
import { useStopOnLeave } from './use-stop-on-leave';

type Phase = 'setup' | 'waiting' | 'ringing' | 'talking';

const WAITS = [
  { key: 'now', seconds: 0 },
  { key: 'soon', seconds: 10 },
  { key: 'later', seconds: 60 },
] as const;
const CALLERS = ['mum', 'office', 'home'] as const;
const CHOICE =
  'flex min-h-16 flex-1 basis-24 cursor-pointer items-center justify-center rounded-pill border-[1.5px] border-line-control px-3 text-center font-semibold leading-tight has-[:checked]:border-teal has-[:checked]:bg-teal has-[:checked]:text-on-fill has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2';
const ROUND = 'flex min-h-20 min-w-32 items-center justify-center rounded-pill px-6 text-[19px] font-bold';

/** The full screen while it rings and while she talks. */
function CallScreen({ ringing, name, onAnswer, onEnd }: { ringing: boolean; name: string; onAnswer: () => void; onEnd: () => void }) {
  const t = useT('unsafe');
  const [seconds, setSeconds] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
  }, []);

  useEffect(() => {
    if (ringing) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [ringing]);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="caller"
      // Escape ends the call.
      onCancel={(e) => {
        e.preventDefault();
        onEnd();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-paper p-4 text-ink"
    >
      <div className="mx-auto flex min-h-full max-w-[420px] flex-col items-center gap-6 text-center">
        <div className="mt-20 flex flex-col gap-1">
          <p id="caller" className="break-words text-[34px] font-bold leading-tight">
            {name}
          </p>
          <p className="text-[18px] text-ink-soft">
            {ringing
              ? t('fake.incoming')
              : `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`}
          </p>
        </div>
        {!ringing && (
          <div className="flex flex-col gap-3 text-[19px]">
            <p className="text-[16px] font-semibold text-ink-soft">{t('fake.sayTitle')}</p>
            {t.keys('fake.say').map((key) => (
              <p key={key}>{t(`fake.say.${key}`)}</p>
            ))}
          </div>
        )}
        <div className="mt-auto flex w-full justify-around gap-4 pb-6">
          <button type="button" onClick={onEnd} className={cn(ROUND, 'bg-emergency text-on-emergency')}>
            {ringing ? t('fake.decline') : t('fake.end')}
          </button>
          {ringing && (
            <button type="button" onClick={onAnswer} className={cn(ROUND, 'bg-teal text-on-fill')}>
              {t('fake.answer')}
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}

/**
 * The ring is one <audio> element that starts on her tap (muted while waiting),
 * so the browser lets it sound later.
 */
export function FakeCall({ id, open, audio }: { id: string; open: boolean; audio: RefObject<HTMLAudioElement | null> }) {
  const t = useT('unsafe');
  const [phase, setPhase] = useState<Phase>('setup');
  const [wait, setWait] = useState<number>(WAITS[0].seconds);
  const [caller, setCaller] = useState<string>(CALLERS[0]);
  const [typed, setTyped] = useState('');
  const [noSound, setNoSound] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const lock = useRef<WakeLockSentinel | null>(null);

  const quiet = () => {
    audio.current?.pause();
    navigator.vibrate?.(0);
  };
  const stop = () => {
    clearTimeout(timer.current);
    quiet();
    void lock.current?.release().catch(() => {});
    lock.current = null;
  };
  useStopOnLeave(stop);
  const end = () => {
    stop();
    setPhase('setup');
  };

  const ring = () => {
    const sound = audio.current;
    if (sound) {
      sound.muted = false;
      sound.currentTime = 0;
    }
    setPhase('ringing');
  };

  const start = () => {
    const sound = audio.current;
    setNoSound(false);
    if (sound) {
      sound.muted = wait > 0;
      sound.currentTime = 0;
      sound.play().catch(() => setNoSound(true));
    }
    navigator.wakeLock?.request('screen').then(
      (l) => (lock.current = l),
      () => {},
    );
    if (!wait) return ring();
    setPhase('waiting');
    timer.current = setTimeout(ring, wait * 1000);
  };

  useEffect(() => {
    if (phase !== 'ringing' || !navigator.vibrate) return;
    const buzz = () => navigator.vibrate([800, 400, 800]);
    buzz();
    const id = setInterval(buzz, 3000);
    return () => {
      clearInterval(id);
      navigator.vibrate(0);
    };
  }, [phase]);

  return (
    <>
      {phase === 'waiting' && (
        <div className={PANEL}>
          <p role="status">{t('fake.waiting')}</p>
          <button type="button" onClick={end} className={ACTION}>
            {t('fake.cancel')}
          </button>
        </div>
      )}
      {open && phase === 'setup' && (
        <div id={id} className={PANEL}>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-1 font-semibold">{t('fake.when')}</legend>
            {WAITS.map(({ key, seconds }) => (
              <label key={key} className={CHOICE}>
                <input type="radio" name="wait" checked={wait === seconds} onChange={() => setWait(seconds)} className="sr-only" />
                {t(`fake.${key}`)}
              </label>
            ))}
          </fieldset>
          <fieldset className="flex flex-wrap gap-2">
            <legend className="mb-1 font-semibold">{t('fake.who')}</legend>
            {CALLERS.map((key) => (
              <label key={key} className={CHOICE}>
                <input
                  type="radio"
                  name="caller"
                  checked={!typed && caller === key}
                  onChange={() => {
                    setCaller(key);
                    setTyped('');
                  }}
                  className="sr-only"
                />
                {t(`fake.${key}`)}
              </label>
            ))}
          </fieldset>
          <label className="flex flex-col gap-1 font-semibold">
            {t('fake.typed')}
            <input type="text" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" maxLength={30} className={FIELD} />
          </label>
          <p className="text-ink-soft">{t('fake.silent')}</p>
          <button type="button" onClick={start} className={cn(ACTION, 'border-accent-fill bg-accent-fill text-on-fill')}>
            {t('fake.start')}
          </button>
        </div>
      )}
      {noSound && <p role="alert">{t('fake.noSound')}</p>}
      {(phase === 'ringing' || phase === 'talking') && (
        <CallScreen
          ringing={phase === 'ringing'}
          name={typed.trim() || t(`fake.${caller}`)}
          onAnswer={() => {
            quiet();
            setPhase('talking');
          }}
          onEnd={end}
        />
      )}
    </>
  );
}
