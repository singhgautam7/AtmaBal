import type { ArtName } from '@/components/art/pictures';
import type { IconName } from '@/components/icon';
import type { HelplineId } from '../helplines';
import type { PlaceType } from '../places';

/**
 * A guide is data here plus text at `guides.<key>` in its locale file:
 *   title, card (one short line for lists), answer
 *   now | care | doctor: { title?, items: { key: text }, labels?: { key: text } }
 *   sections: { key: { title, body?, items?, labels? } }
 *   more: { key: { q, a } }
 * Every block is optional except title, card and answer.
 *
 * `art`, `icons` and `hideText` name text by its path without `items`:
 * 'now.heat', 'sections.who.age', 'sections.buy' (a note's picture), 'path.sp'.
 */
export type Action =
  | { kind: 'call'; id: HelplineId }
  | { kind: 'official'; id: string }
  /** `to` is a route without locale, e.g. 'complaint-letter' or 'periods/late'. */
  | { kind: 'page'; to: string }
  | { kind: 'near'; type: PlaceType };

/** One block of a guide, in the order it is drawn. 'folds' is the card of closed questions. */
export type Block =
  | 'now'
  | 'care'
  | 'doctor'
  | 'extra'
  | 'topic'
  | 'say'
  | 'path'
  | 'choices'
  | 'end'
  | 'folds'
  | FoldPath;

export type FoldPath = `sections.${string}` | `more.${string}`;

export interface Guide {
  /** Route without locale: 'periods/first'. */
  slug: string;
  ns: string;
  key: string;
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
  order: Block[];
  /** Closed, in one white card, with Sources last. */
  folds: FoldPath[];
  art?: Partial<Record<string, ArtName>>;
  icons?: Partial<Record<string, IconName>>;
  /** Rows that show only the label, where the language has one. */
  hideText?: string[];
  /** A wide picture. */
  topic?: ArtName;
  /** `now` is a list, not steps in order. */
  unnumbered?: boolean;
  /** The pictures of `now` move once (styles/motion.css). */
  play?: true;
}
