/**
 * The options form: which cards each situation shows. Text is in
 * locales/<lang>/options.json under `cards.<id>`; numbers are in data/facts.
 */
import type { HelplineId } from './helplines';

export const SCENARIOS = [
  'rape',
  'home',
  'dowry',
  'work',
  'stalking',
  'image_abuse',
  'street',
  'acid',
  'kidnapping',
  'trafficking',
  'pocso',
  'unsure',
] as const;

export type Scenario = (typeof SCENARIOS)[number];

export interface OptionCard {
  /** Keys of SOURCES. With sources, the card has a "law behind this" fold. */
  sources?: string[];
  call?: HelplineId[];
  /** Page routes. */
  links?: string[];
  /** Adds a "find near me" button. */
  near?: 'osc' | 'police';
}

export const CARDS = {
  notDeciding: { call: ['women'], links: ['calm', 'incident-log'] },
  zeroFir: { sources: ['safetyBnss'], links: ['rights/fir-refused', 'complaint-letter'], near: 'police' },
  medical: { sources: ['safetyBnss', 'legalMohfw'], links: ['how-it-works'] },
  childMedical: { sources: ['safetyPocso', 'safetyBnss'], links: ['under18'] },
  rape: { sources: ['safetyBns', 'safetyBnss'], links: ['first-24-hours'] },
  osc: { sources: ['legalOsc', 'legalMission'], near: 'osc', links: ['how-it-works'] },
  legalAid: { sources: ['legalLsa'], call: ['legalAid'] },
  evidence: { sources: ['legalBsa'], links: ['incident-log'] },
  cyber: { sources: ['safetyItAct', 'safetyBns'], call: ['cyber'] },
  takedown: { sources: ['safetyItAct', 'safetyItRules', 'legalTakedown'] },
  dvOrders: { sources: ['legalPwdva'] },
  dvDowry: { sources: ['legalPwdva'] },
  cruelty: { sources: ['safetyBns'], links: ['complaint-letter'] },
  dowry: { sources: ['legalDowry'], links: ['complaint-letter'] },
  posh: { sources: ['legalPosh'], links: ['work/harassment'] },
  stalking: { sources: ['safetyBns'], links: ['complaint-letter'] },
  street: { sources: ['safetyBns'], links: ['complaint-letter'] },
  acid: { sources: ['safetyBnss', 'safetyBns'] },
  kidnapping: { sources: ['safetyBns', 'safetyBnss'], call: ['emergency'], near: 'police' },
  trafficking: { sources: ['safetyBns', 'legalItpa', 'legalLsa'], call: ['emergency', 'women'] },
  childReport: { sources: ['safetyPocso'], call: ['child', 'emergency'] },
  counsellor: { sources: ['legalOsc'], call: ['women', 'mental'] },
  learn: { sources: ['legalLsa'], links: ['rights', 'guides'] },
} satisfies Record<string, OptionCard>;

export type CardId = keyof typeof CARDS;

export const OUTCOMES: Record<Scenario, CardId[]> = {
  rape: ['zeroFir', 'medical', 'rape', 'osc', 'legalAid', 'notDeciding'],
  home: ['dvOrders', 'osc', 'cruelty', 'notDeciding'],
  dowry: ['dowry', 'dvDowry', 'osc', 'notDeciding'],
  work: ['posh', 'legalAid', 'osc', 'notDeciding'],
  stalking: ['stalking', 'evidence', 'legalAid', 'notDeciding'],
  image_abuse: ['cyber', 'evidence', 'takedown', 'notDeciding'],
  street: ['street', 'osc', 'legalAid', 'notDeciding'],
  acid: ['zeroFir', 'acid', 'legalAid', 'notDeciding'],
  kidnapping: ['kidnapping', 'osc', 'legalAid', 'notDeciding'],
  trafficking: ['trafficking', 'osc', 'legalAid', 'notDeciding'],
  pocso: ['childReport', 'childMedical', 'osc', 'notDeciding'],
  unsure: ['counsellor', 'learn', 'osc', 'notDeciding'],
};

/** Guides that go with a situation. */
export const SCENARIO_GUIDES: Partial<Record<Scenario, string[]>> = {
  image_abuse: ['photos'],
  work: ['work/harassment', 'work'],
  pocso: ['under18'],
};

/** Links shown under every result. */
export const ALWAYS = ['first-24-hours', 'rights', 'complaint-letter', 'incident-log'];

/** Cards that cite a law changed on 1 July 2024. */
export const NEW_LAW_SOURCES = ['safetyBns', 'safetyBnss', 'legalBsa'];

export const ROUTES = [
  ...new Set([
    ...ALWAYS,
    ...Object.values<OptionCard>(CARDS).flatMap((c) => c.links ?? []),
    ...Object.values(SCENARIO_GUIDES).flat(),
  ]),
];
