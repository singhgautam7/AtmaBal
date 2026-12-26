'use client';

import dynamic from 'next/dynamic';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { IconChevronRight } from '@/components/icons';
import { useT } from '@/i18n/client';
import { EXERCISES, type ExerciseId } from '@/lib/breathing';
import { cn } from '@/lib/cn';
import { IconPlay, IconVibrate } from './icons';
import { PICTURES, PictureThumb, type Look } from './picture';
import type { Run } from './player';
import { SOUNDS, type Sound, type SoundKind } from './sound';
import { TalkRow } from './talk';

// Rendered on the server too, so its file is named in the page and saved for offline use.
const Player = dynamic(() => import('./player'));

const LENGTHS = [1, 3, 5];
const CHOICE =
  'choice flex h-full min-h-12 cursor-pointer flex-col justify-center rounded-md border border-line-control bg-surface peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-(--focus-ring)';
const PICKED = 'peer-checked:border-2 peer-checked:border-teal peer-checked:bg-teal-soft';
const SOLID = 'peer-checked:border-teal peer-checked:bg-teal peer-checked:text-on-fill';

/** One of a set of radio buttons drawn as a card. */
function Choice({
  name,
  checked,
  onSelect,
  className,
  children,
}: {
  name: string;
  checked: boolean;
  onSelect: () => void;
  className: string;
  children: ReactNode;
}) {
  return (
    <label className="relative block">
      <input type="radio" name={name} checked={checked} onChange={onSelect} className="peer sr-only" />
      <span className={className}>{children}</span>
    </label>
  );
}

function Group({ title, className, children }: { title: string; className: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-[17px] font-bold">{title}</legend>
      <div className={className}>{children}</div>
    </fieldset>
  );
}

export function CalmTools({ locale, guides }: { locale: string; guides: ReactNode }) {
  const t = useT('calm');
  const [exercise, setExercise] = useState<ExerciseId>('slow');
  const [minutes, setMinutes] = useState(1);
  const [skipHolds, setSkipHolds] = useState(false);
  const [look, setLook] = useState<Look>('flower');
  const [soundKind, setSoundKind] = useState<SoundKind>('off');
  const [volume, setVolume] = useState(60);
  const [vibration, setVibration] = useState(false);
  const [canVibrate, setCanVibrate] = useState(false);
  const [run, setRun] = useState<Run | null>(null);
  const [stopped, setStopped] = useState(false);
  const [sound, setSound] = useState<Sound | null>(null);

  const audio = useRef<AudioContext | null>(null);
  const soundRef = useRef<Sound | null>(null);
  const preview = useRef<ReturnType<typeof setTimeout>>(undefined);
  const opener = useRef<HTMLElement | null>(null);
  const panic = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setCanVibrate('vibrate' in navigator && window.matchMedia('(hover: none) and (pointer: coarse)').matches);
    // A link to #panic only brings the button forward: sound and vibration need her tap.
    if (window.location.hash === '#panic') panic.current?.focus();
    return () => {
      clearTimeout(preview.current);
      void audio.current?.close();
    };
  }, []);

  /** Must run inside a tap, or the browser keeps the sound off. */
  const wake = () => {
    if (!('AudioContext' in window)) return null;
    audio.current ??= new AudioContext();
    void audio.current.resume();
    return audio.current;
  };

  const hushAfter = (ms: number) => {
    clearTimeout(preview.current);
    preview.current = setTimeout(() => soundRef.current?.level(0), ms);
  };

  async function chooseSound(kind: SoundKind) {
    setSoundKind(kind);
    if (kind === 'off') {
      soundRef.current?.level(0);
      soundRef.current?.play('off');
      return;
    }
    const ctx = wake();
    if (!ctx) return;
    const { createSound } = await import('./player');
    soundRef.current ??= createSound(ctx);
    setSound(soundRef.current);
    soundRef.current.play(kind);
    soundRef.current.level(volume);
    hushAfter(5000);
  }

  const changeVolume = (next: number) => {
    setVolume(next);
    if (run) return; // The player sets the level itself.
    wake();
    soundRef.current?.level(next);
    hushAfter(3000);
  };

  const open = (isPanic: boolean) => {
    clearTimeout(preview.current);
    if (soundKind !== 'off') wake();
    if (!run) opener.current = document.activeElement as HTMLElement;
    setStopped(false);
    setRun({
      id: performance.now(),
      exercise: isPanic ? 'slow' : exercise,
      minutes: isPanic ? undefined : minutes,
      skipHolds: !isPanic && skipHolds,
      panic: isPanic,
      look,
    });
  };

  const close = (finished: boolean) => {
    setRun(null);
    setStopped(!finished);
    // After the page is reachable again.
    setTimeout(() => opener.current?.focus(), 0);
  };

  const name = t(`exercises.${exercise}.name`);
  const isBox = exercise === 'box';
  const isSigh = exercise === 'sigh';
  const soundOn = soundKind !== 'off';

  return (
    <div className="grid gap-x-9 gap-y-5 lg:grid-cols-[minmax(0,34%)_minmax(0,1fr)] lg:grid-rows-[auto_1fr] lg:items-start">
      <div className="flex flex-col gap-3">
        <h1 className="title-page">{t('hub.title')}</h1>
        <TalkRow />
        <button
          ref={panic}
          type="button"
          onClick={() => open(true)}
          className="press flex min-h-[56px] items-center justify-between gap-3 rounded-pill bg-accent-fill px-6 text-[19px] font-bold text-on-fill"
        >
          {t('hub.panic')}
          <IconChevronRight strokeWidth={2.2} />
        </button>
      </div>

      <section
        aria-label={t('setup.aria')}
        className="flex flex-col gap-[18px] lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:rounded-lg lg:border lg:border-line-strong lg:bg-surface lg:px-[26px] lg:py-6"
      >
        <h2 className="title-section lg:text-[25px]">{t('setup.title')}</h2>
        <div className="flex flex-col gap-[18px] lg:grid lg:grid-cols-2 lg:gap-7">
          <div className="flex flex-col gap-[18px]">
            <Group title={t('setup.exerciseTitle')} className="grid grid-cols-2 gap-2">
              {(Object.keys(EXERCISES) as ExerciseId[]).map((id) => (
                <Choice
                  key={id}
                  name="exercise"
                  checked={exercise === id}
                  onSelect={() => setExercise(id)}
                  className={cn(CHOICE, PICKED, 'min-h-[86px] px-3 py-2.5')}
                >
                  <span className="text-[17px] font-bold leading-snug">{t(`exercises.${id}.name`)}</span>
                  <span className="text-[15px] leading-snug text-ink-soft">{t(`exercises.${id}.desc`)}</span>
                </Choice>
              ))}
            </Group>
            {isBox && (
              <button type="button" onClick={() => setSkipHolds(!skipHolds)} className="rise min-h-12 self-start font-semibold text-accent-deep underline">
                {t(skipHolds ? 'setup.addHolds' : 'setup.skipHolds')}
              </button>
            )}
            {isSigh && <p className="rise text-ink-soft">{t('setup.evidenceSigh')}</p>}
            <Group title={t('setup.lengthTitle')} className="grid grid-cols-3 rounded-pill bg-teal-soft p-1">
              {LENGTHS.map((m) => (
                <Choice
                  key={m}
                  name="length"
                  checked={minutes === m}
                  onSelect={() => setMinutes(m)}
                  className="choice flex min-h-12 cursor-pointer items-center justify-center rounded-pill font-bold peer-checked:bg-teal peer-checked:text-on-fill peer-focus-visible:outline-3 peer-focus-visible:outline-(--focus-ring)"
                >
                  {t('setup.minutes', { minutes: m })}
                </Choice>
              ))}
            </Group>
          </div>

          <div className="flex flex-col gap-[18px]">
            <Group title={t('setup.pictureTitle')} className="grid grid-cols-3 gap-2">
              {PICTURES.map((p) => (
                <Choice
                  key={p}
                  name="picture"
                  checked={look === p}
                  onSelect={() => setLook(p)}
                  className={cn(CHOICE, PICKED, 'items-center gap-0.5 py-1.5 font-bold')}
                >
                  <PictureThumb look={p} />
                  {t(`pictures.${p}`)}
                </Choice>
              ))}
            </Group>
            <div className="flex flex-col gap-2">
              <Group title={t('setup.soundTitle')} className="grid grid-cols-3 gap-2">
                {SOUNDS.map((kind) => (
                  <Choice
                    key={kind}
                    name="sound"
                    checked={soundKind === kind}
                    onSelect={() => void chooseSound(kind)}
                    className={cn(CHOICE, SOLID, 'min-h-12 items-center px-1 text-center font-bold long:text-[15px]')}
                  >
                    {t(`sounds.${kind}`)}
                  </Choice>
                ))}
              </Group>
              {soundOn && (
                <label className="rise flex min-h-12 items-center gap-3 font-semibold">
                  {t('setup.volume')}
                  <input
                    type="range"
                    min={5}
                    max={100}
                    value={volume}
                    onChange={(e) => changeVolume(Number(e.target.value))}
                    className="h-12 min-w-0 flex-1 accent-teal"
                  />
                </label>
              )}
              <p className="text-ink-soft">{t('setup.soundNote')}</p>
            </div>
            {canVibrate && (
              <button
                type="button"
                onClick={() => {
                  if (!vibration) navigator.vibrate(40);
                  setVibration(!vibration);
                }}
                className="flex min-h-12 items-center gap-2 self-start font-semibold"
              >
                <IconVibrate />
                {t(vibration ? 'setup.vibrationOn' : 'setup.vibrationOff')}
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => open(false)}
            className="press flex min-h-16 items-center justify-center gap-4 rounded-pill bg-teal px-5 py-2 text-on-fill"
          >
            <IconPlay />
            <span className="flex flex-col text-start">
              <span className="text-[20px] font-bold leading-tight">{t('setup.start')}</span>
              <span className="text-[15px] font-medium">{t('setup.startLabel', { exercise: name, minutes })}</span>
            </span>
          </button>
          <p className="text-center text-ink-soft">{t('setup.stopDizzy')}</p>
        </div>
      </section>

      <div className="flex flex-col gap-3 lg:col-start-1">
        <h2 className="title-section">{t('hub.guidesTitle')}</h2>
        {guides}
      </div>

      <p role="status" className="sr-only">
        {stopped ? t('player.announce.stopped') : ''}
      </p>

      <Player
        locale={locale}
        run={run}
        sound={sound}
        soundOn={soundOn}
        volume={volume}
        onVolume={changeVolume}
        vibration={vibration}
        onVibration={canVibrate ? setVibration : undefined}
        onAgain={() => run && open(run.panic)}
        onPanic={() => open(true)}
        onClose={close}
      />
    </div>
  );
}
