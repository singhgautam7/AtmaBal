import type { HelplineId } from '../helplines';
import type { PlaceType } from '../places';

/**
 * A guide is data here plus text at `guides.<key>` in its locale file:
 *   title, card (one short line for lists), answer
 *   now | care | doctor: { title?, items: { key: text } }
 *   sections: { key: { title, body?, items?: { key: text } } }
 *   more: { key: { q, a } }
 * Every block is optional except title, card and answer.
 */
export type Action =
  | { kind: 'call'; id: HelplineId }
  | { kind: 'official'; id: string }
  /** `to` is a route without locale, e.g. 'complaint-letter' or 'periods/late'. */
  | { kind: 'page'; to: string }
  | { kind: 'near'; type: PlaceType };

export type GuideBlock = 'now' | 'sections' | 'care' | 'doctor' | 'extra' | 'more';

export interface Guide {
  /** Route without locale: 'periods/first'. */
  slug: string;
  ns: string;
  key: string;
  minutes: number;
  /** Keys of SOURCES. */
  sources: string[];
  /** Routes to show under "Read next". */
  next: string[];
  /** Who must review it before launch. */
  reviewer: 'doctor' | 'lawyer';
  /**
   * 'official' = checked against official sources by the independent checker.
   * 'expert' may be set only after a real doctor or lawyer has read the page.
   */
  review: 'none' | 'official' | 'expert';
  highRisk?: boolean;
  /** True: real page title and description, so it can be found on Google. */
  openTitle?: boolean;
  /** Buttons under a block: 'now', 'care', 'doctor', 'section:<key>', 'end'. */
  actions?: Partial<Record<string, Action[]>>;
  /** Sections in a warm box, for guides whose list is the answer itself. */
  warmSections?: boolean;
  /** Default: now, sections, care, doctor, extra, more. */
  order?: GuideBlock[];
}
