/**
 * The only place phone numbers live. Names and descriptions are text, in
 * locales/<lang>/helplines.json under `lines.<id>`.
 */
export type HelplineId =
  | 'emergency'
  | 'women'
  | 'child'
  | 'cyber'
  | 'ncw'
  | 'mental'
  | 'legalAid';

export type HelpCategory = 'emergency' | 'women' | 'child' | 'online' | 'legal' | 'mental';

export interface Helpline {
  id: HelplineId;
  /** As shown. */
  number: string;
  /** Digits only, for tel: links. */
  dial: string;
  categories: HelpCategory[];
  /** Full-length number for networks where the short code fails. */
  fallback?: { number: string; dial: string; sourceUrl: string };
  sourceTitle: string;
  sourceUrl: string;
  checkedOn: string;
}

const PIB = 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=';
const NCW_FACTSHEET = 'https://pib.gov.in/FactsheetDetails.aspx?Id=150678';
const TELE_MANAS = `${PIB}2188003`;

const line = (
  id: HelplineId,
  number: string,
  categories: HelpCategory[],
  sourceTitle: string,
  sourceUrl: string,
  fallback?: { number: string; sourceUrl: string },
): Helpline => ({
  id,
  number,
  dial: number.replace(/\D/g, ''),
  categories,
  fallback: fallback && { ...fallback, dial: fallback.number.replace(/\D/g, '') },
  sourceTitle,
  sourceUrl,
  checkedOn: '2026-12-26',
});

/** Only numbers an official page shows. `checkedOn` is when that page was opened. */
export const HELPLINES: Record<HelplineId, Helpline> = {
  emergency: line('emergency', '112', ['emergency'], 'Emergency Response Support System, PIB', `${PIB}1910101`),
  women: line('women', '181', ['women', 'emergency'], 'Women Helpline, PIB', `${PIB}1910101`),
  child: line('child', '1098', ['child'], 'Child Helpline, Ministry of Women and Child Development', 'https://wcd.gov.in/child/child-helpline'),
  cyber: line('cyber', '1930', ['online'], 'Cyber fraud helpline, PIB (Ministry of Home Affairs)', `${PIB}1814120`),
  ncw: line('ncw', '14490', ['women', 'legal'], 'National Commission for Women', 'https://www.ncw.gov.in/', {
    number: '7827170170',
    sourceUrl: NCW_FACTSHEET,
  }),
  mental: line('mental', '14416', ['mental'], 'Tele MANAS, PIB (Ministry of Health)', TELE_MANAS, {
    number: '1-800-891-4416',
    sourceUrl: TELE_MANAS,
  }),
  legalAid: line('legalAid', '15100', ['legal'], 'National Legal Services Authority', 'https://nalsa.gov.in/'),
};
