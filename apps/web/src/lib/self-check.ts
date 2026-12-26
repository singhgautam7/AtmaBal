/**
 * "Is this normal?": one function over one table. Thresholds and sources are
 * listed in specs/research/check-thresholds.md. It never names a condition.
 * Any answer not in the table is 'common'.
 */
export type Level = 'common' | 'doctor' | 'care';

export interface Rule {
  question: string;
  answer: string;
  level: Exclude<Level, 'common'>;
  threshold: string;
  sourceUrl: string;
}

const NHS = 'https://www.nhs.uk';
const HEAVY = `${NHS}/conditions/heavy-periods/`;
const PAIN = `${NHS}/symptoms/period-pain/`;
const PELVIC = `${NHS}/symptoms/pelvic-pain/`;

const rule = (question: string, answer: string, level: Rule['level'], threshold: string, sourceUrl: string): Rule => ({
  question,
  answer,
  level,
  threshold,
  sourceUrl,
});

/** In question order, so "You told us" reads in the order she answered. */
export const RULES: readonly Rule[] = [
  rule('now', 'soaking', 'care', 'a pad every hour for several hours', 'https://www.acog.org/womens-health/faqs/heavy-menstrual-bleeding'),
  rule('now', 'faint', 'care', 'faint, very dizzy, very pale', `${NHS}/conditions/ectopic-pregnancy/`),
  rule('now', 'pain', 'care', 'sudden or severe pelvic pain', PELVIC),
  rule('pregnant', 'symptoms', 'care', 'pregnant or may be, with pain or bleeding', PELVIC),
  rule('pregnant', 'maybe', 'doctor', 'missed period and possible pregnancy', `${NHS}/conditions/periods/`),
  rule('fever', 'yes', 'care', 'high temperature with pelvic pain, or with a tampon or cup', `${NHS}/conditions/toxic-shock-syndrome/`),
  rule('flow', 'often', 'doctor', 'every 1 to 2 hours, or 2 products', HEAVY),
  rule('flow', 'clots', 'doctor', 'clots over about 2.5 cm, or bleeding through', HEAVY),
  rule('length', 'long', 'doctor', 'over 7 days', HEAVY),
  rule('pain', 'stops', 'doctor', 'stops usual activities', PAIN),
  rule('pain', 'notHelped', 'care', 'severe or worse than usual, painkillers have not helped', PAIN),
  rule('gap', 'outside', 'doctor', 'under 21 or over 35 days', `${NHS}/symptoms/irregular-periods/`),
  rule('gap', 'missed', 'doctor', '3 missed in a row', `${NHS}/symptoms/missed-or-late-periods/`),
  rule('between', 'yes', 'doctor', 'between periods or after sex', HEAVY),
];

/** The most serious answer wins. `told` is every answer that raised the result. */
export function assess(answers: Readonly<Record<string, string>>): { level: Level; told: Rule[] } {
  const told = RULES.filter((r) => answers[r.question] === r.answer);
  const level: Level = told.some((r) => r.level === 'care') ? 'care' : told.length ? 'doctor' : 'common';
  return { level, told };
}
