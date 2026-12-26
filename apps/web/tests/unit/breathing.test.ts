import { describe, expect, it } from 'vitest';
import {
  EXERCISES,
  at,
  elapsedMs,
  lengthMs,
  pauseClock,
  phasesOf,
  resumeClock,
  startClock,
  type ExerciseId,
} from '@/lib/breathing';

const ids = Object.keys(EXERCISES) as ExerciseId[];

describe('breathing engine', () => {
  it('walks every step of every exercise in order, from its first second', () => {
    for (const id of ids) {
      let t = 0;
      EXERCISES[id].forEach((phase, i) => {
        const m = at(id, t);
        expect([m.phaseIndex, m.phase.key, m.count, m.cycle]).toEqual([i, phase.key, 1, 1]);
        expect(at(id, t + phase.seconds * 1000 - 1).count).toBe(phase.seconds);
        t += phase.seconds * 1000;
      });
      expect(at(id, t)).toMatchObject({ phaseIndex: 0, cycle: 2, count: 1, progress: 0 });
    }
  });

  it('changes step exactly on the boundary', () => {
    expect(at('slow', 3999).phase.key).toBe('in');
    expect(at('slow', 4000).phase.key).toBe('out');
    expect(at('slow', 3999).level).toBeCloseTo(1, 3);
    expect(at('slow', 9999).level).toBeCloseTo(0, 3);
  });

  it('skips the holds', () => {
    expect(phasesOf('box', true).map((p) => p.key)).toEqual(['in', 'out']);
    expect(at('box', 4000, { skipHolds: true }).phase.key).toBe('out');
    expect(at('box', 4000).phase.key).toBe('holdIn');
  });

  it('ends 1, 3 and 5 minutes at the end of a round, never before the time', () => {
    for (const id of ids) {
      for (const minutes of [1, 3, 5]) {
        for (const skipHolds of [false, true]) {
          const round = phasesOf(id, skipHolds).reduce((s, p) => s + p.seconds * 1000, 0);
          const total = lengthMs(id, { minutes, skipHolds })!;
          expect(total % round).toBe(0);
          expect(total).toBeGreaterThanOrEqual(minutes * 60_000);
          expect(total - minutes * 60_000).toBeLessThan(round);
          expect(at(id, total - 1, { minutes, skipHolds }).finished).toBe(false);
          const end = at(id, total, { minutes, skipHolds });
          expect(end).toMatchObject({ finished: true, msLeft: 0, phaseIndex: phasesOf(id, skipHolds).length - 1 });
        }
      }
    }
    expect(lengthMs('slow', { minutes: 1 })).toBe(60_000);
  });

  it('never finishes in panic (no limit)', () => {
    expect(at('slow', 3_600_000)).toMatchObject({ finished: false, msLeft: null, breath: 361 });
  });

  it('is right after a long sleep', () => {
    expect(at('slow', 10 * 60_000 + 4500)).toMatchObject({ cycle: 61, count: 1 });
    expect(at('slow', 10 * 60_000, { minutes: 1 }).finished).toBe(true);
  });

  it('counts the senses without tying them to breaths', () => {
    expect(at('senses', 16_000)).toMatchObject({ phaseIndex: 1, breath: 2, cycle: 1 });
  });

  it('leaves pauses out of the time', () => {
    let clock = startClock(1000);
    clock = pauseClock(clock, 3000);
    expect(elapsedMs(clock, 50_000)).toBe(2000);
    expect(pauseClock(clock, 9000)).toBe(clock);
    clock = resumeClock(clock, 10_000);
    expect(elapsedMs(clock, 11_000)).toBe(3000);
    expect(resumeClock(clock, 12_000)).toBe(clock);
  });
});
