/**
 * The breathing engine. Exercises are data, and everything on screen is worked
 * out from the time gone by, never from chained timers, so a throttled or
 * sleeping tab is still right when it wakes.
 */
export type PhaseKind = 'in' | 'out' | 'hold' | 'sense';

export interface Phase {
  /** Text key under `exercises.<id>.steps`. */
  key: string;
  kind: PhaseKind;
  seconds: number;
  /** How open the picture is at the end of the step, 0 to 1. */
  level: number;
}

const step = (key: string, kind: PhaseKind, seconds: number, level: number): Phase => ({ key, kind, seconds, level });
const sense = (key: string) => step(key, 'sense', 15, 0);

export const EXERCISES = {
  sigh: [step('in', 'in', 2, 0.72), step('more', 'in', 1, 1), step('out', 'out', 6, 0)],
  slow: [step('in', 'in', 4, 1), step('out', 'out', 6, 0)],
  box: [step('in', 'in', 4, 1), step('holdIn', 'hold', 4, 1), step('out', 'out', 4, 0), step('holdOut', 'hold', 4, 0)],
  senses: [sense('see'), sense('touch'), sense('hear'), sense('smell'), sense('taste')],
} satisfies Record<string, Phase[]>;

export type ExerciseId = keyof typeof EXERCISES;

export interface Options {
  /** Left out: no time limit (panic). */
  minutes?: number;
  skipHolds?: boolean;
}

export interface Moment {
  phase: Phase;
  phaseIndex: number;
  /** 0 to 1 through the step. */
  progress: number;
  /** Second of the step, from 1. */
  count: number;
  /** Round of all the steps, from 1. */
  cycle: number;
  /** From 1. One round is one breath; the senses exercise has its own slow one. */
  breath: number;
  level: number;
  msLeft: number | null;
  finished: boolean;
}

const SENSE_BREATH_MS = 9000;

const ease = (q: number) => (1 - Math.cos(Math.PI * q)) / 2;

export function phasesOf(exercise: ExerciseId, skipHolds?: boolean): Phase[] {
  const all: Phase[] = EXERCISES[exercise];
  return skipHolds ? all.filter((p) => p.kind !== 'hold') : all;
}

/** The chosen length, stretched so it ends with a whole round. */
export function lengthMs(exercise: ExerciseId, { minutes, skipHolds }: Options): number | null {
  if (!minutes) return null;
  const round = phasesOf(exercise, skipHolds).reduce((sum, p) => sum + p.seconds * 1000, 0);
  return Math.ceil((minutes * 60_000) / round) * round;
}

export function at(exercise: ExerciseId, elapsedMs: number, options: Options = {}): Moment {
  const phases = phasesOf(exercise, options.skipHolds);
  const round = phases.reduce((sum, p) => sum + p.seconds * 1000, 0);
  const total = lengthMs(exercise, options);
  const elapsed = Math.max(0, elapsedMs);
  const finished = total !== null && elapsed >= total;
  const t = finished ? total - 1 : elapsed;

  let into = t % round;
  let phaseIndex = 0;
  while (into >= phases[phaseIndex]!.seconds * 1000) into -= phases[phaseIndex++]!.seconds * 1000;
  const phase = phases[phaseIndex]!;
  const progress = into / (phase.seconds * 1000);
  const cycle = Math.floor(t / round) + 1;

  let level: number;
  if (phase.kind === 'sense') {
    const q = (t % SENSE_BREATH_MS) / SENSE_BREATH_MS;
    level = 0.15 + 0.7 * (q < 0.42 ? ease(q / 0.42) : 1 - ease(Math.pow((q - 0.42) / 0.58, 0.8)));
  } else {
    const from = phases[(phaseIndex + phases.length - 1) % phases.length]!.level;
    // Slightly quicker at the start of the breath out.
    const e = ease(phase.level >= from ? progress : Math.pow(progress, 0.8));
    level = from + (phase.level - from) * e;
  }

  return {
    phase,
    phaseIndex,
    progress,
    count: Math.min(phase.seconds, Math.floor(into / 1000) + 1),
    cycle,
    breath: phase.kind === 'sense' ? Math.floor(t / SENSE_BREATH_MS) + 1 : cycle,
    level: finished ? 0 : level,
    msLeft: total === null ? null : Math.max(0, total - elapsed),
    finished,
  };
}

/** Time gone by, without the pauses. `now` is performance.now(). */
export interface Clock {
  start: number;
  pausedAt: number | null;
  away: number;
}

export const startClock = (now: number): Clock => ({ start: now, pausedAt: null, away: 0 });
export const pauseClock = (c: Clock, now: number): Clock => (c.pausedAt === null ? { ...c, pausedAt: now } : c);
export const resumeClock = (c: Clock, now: number): Clock =>
  c.pausedAt === null ? c : { ...c, pausedAt: null, away: c.away + now - c.pausedAt };
export const elapsedMs = (c: Clock, now: number): number => (c.pausedAt ?? now) - c.start - c.away;
