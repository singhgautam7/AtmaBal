import { describe, expect, it } from 'vitest';
import text from '../../locales/en/periods.json';
import { RULES, assess } from '@/lib/self-check';

const questions: Record<string, { a: Record<string, string>; told?: Record<string, string> }> = text.check.questions;
const everyCommon = Object.fromEntries(
  Object.entries(questions).map(([q, { a }]) => [
    q,
    Object.keys(a).find((k) => !RULES.some((r) => r.question === q && r.answer === k))!,
  ]),
);

describe('self check', () => {
  it('is common when nothing is on the list', () => {
    expect(assess(everyCommon)).toEqual({ level: 'common', told: [] });
    expect(assess({})).toEqual({ level: 'common', told: [] });
  });
  it.each(RULES)('$question=$answer gives $level', (r) => {
    expect(assess({ ...everyCommon, [r.question]: r.answer })).toEqual({ level: r.level, told: [r] });
    expect(r.threshold).toBeTruthy();
    expect(r.sourceUrl).toMatch(/^https:\/\//);
  });
  it('lets the most serious answer win and lists all raised answers in order', () => {
    const result = assess({ length: 'long', pain: 'notHelped', between: 'yes' });
    expect(result.level).toBe('care');
    expect(result.told.map((r) => r.question)).toEqual(['length', 'pain', 'between']);
    expect(assess({ length: 'long', between: 'yes' }).level).toBe('doctor');
  });
  it('has a rule for every "told" line and text for every rule', () => {
    const fromText = Object.entries(questions).flatMap(([q, v]) => Object.keys(v.told ?? {}).map((a) => `${q}.${a}`));
    expect(RULES.map((r) => `${r.question}.${r.answer}`).sort()).toEqual(fromText.sort());
    for (const r of RULES) expect(questions[r.question]!.a[r.answer]).toBeTruthy();
  });
  it('never names a condition', () => {
    const banned = /pcos|pmos|pmdd|endometri|adenomyosis|fibroid|polyp|an(a)?emi|thyroid|diabet|cancer|tumou?r|ectopic|miscarr|infection|toxic shock|menorrhagia|dysmenorrh|amenorr|syndrome|disorder/i;
    expect(JSON.stringify(text.check)).not.toMatch(banned);
  });
});
