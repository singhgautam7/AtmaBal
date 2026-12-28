import type { ArtName } from '@/components/art/pictures';
import type { Action } from './guides/types';

/**
 * The official websites we explain. Text: `sites.<id>` in locales official.json.
 * Sources and limits: ./facts/official.ts. Titles: common.json `guide.official.<id>`.
 */
export type OfficialId = 'cybercrime' | 'stopncii' | 'takeitdown' | 'shebox' | 'ncw';

export interface OfficialSite {
  id: OfficialId;
  url: string;
  /** More addresses on the same site. Labels: `sites.<id>.links.<key>`. */
  extraUrls: Record<string, string>;
  /** Our pages that help with this. */
  related: string[];
  /** What to do if the site does not work. */
  fallbacks: Action[];
  /** Keys of SOURCES. */
  sources: string[];
  stepsCheckedOn: string;
  /** Picture on the hub. */
  art: ArtName;
  /** Picture of each step, by step key. */
  stepArt: Record<string, ArtName>;
  /** Steps that show only the label, where the label exists. */
  hideText?: string[];
  /** The site's own button names, exactly as the English steps write them. */
  buttons: string[];
  /** Show the "under 18 in the picture" warning. */
  images?: boolean;
}

const stepsCheckedOn = '2026-12-26';

export const OFFICIAL_SITES: Record<OfficialId, OfficialSite> = {
  cybercrime: {
    id: 'cybercrime',
    art: 'open-site',
    stepArt: {
      open: 'open-site',
      read: 'read-notice',
      register: 'phone-code',
      fill: 'fill-form',
      save: 'save-number',
      track: 'track-later',
    },
    hideText: ['fill'],
    buttons: ['Register a Complaint', 'Track your Complaint', 'Acknowledgement No.', 'Get OTP'],
    url: 'https://cybercrime.gov.in/',
    extraUrls: {
      track: 'https://cybercrime.gov.in/check-status',
      social: 'https://cybercrime.gov.in/report-abuse-social-media',
      anonymous: 'https://cybercrime.gov.in/crimereportanonymously',
    },
    related: ['photos', 'complaint-letter', 'incident-log'],
    fallbacks: [
      { kind: 'call', id: 'cyber' },
      { kind: 'call', id: 'women' },
      { kind: 'near', type: 'police' },
      { kind: 'page', to: 'complaint-letter' },
      { kind: 'page', to: 'incident-log' },
    ],
    sources: ['officialCyberNotice', 'officialCyberFaq', 'officialCyberStatus', 'officialCyberAbuse'],
    stepsCheckedOn,
    images: true,
  },
  stopncii: {
    id: 'stopncii',
    art: 'block-copies',
    stepArt: {
      open: 'open-site',
      agree: 'press-agree',
      choose: 'choose-file',
      save: 'case-and-key',
      check: 'track-later',
    },
    buttons: ['Create Your Case', 'Agree', 'Check Case Status', 'Withdraw'],
    url: 'https://stopncii.org/',
    extraUrls: { create: 'https://stopncii.org/create-your-case/' },
    related: ['photos', 'incident-log'],
    fallbacks: [
      { kind: 'call', id: 'women' },
      { kind: 'near', type: 'police' },
      { kind: 'page', to: 'complaint-letter' },
      { kind: 'page', to: 'incident-log' },
    ],
    sources: ['officialStopHome', 'officialStopCreate', 'officialStopFaq'],
    stepsCheckedOn,
    images: true,
  },
  takeitdown: {
    id: 'takeitdown',
    art: 'choose-file',
    stepArt: { open: 'open-site', answer: 'answer-questions', choose: 'choose-file', after: 'do-not-share' },
    hideText: ['answer'],
    buttons: ['Get Started'],
    url: 'https://takeitdown.ncmec.org/',
    extraUrls: {},
    related: ['under18', 'photos'],
    fallbacks: [
      { kind: 'call', id: 'child' },
      { kind: 'near', type: 'police' },
      { kind: 'page', to: 'incident-log' },
    ],
    sources: ['officialTid'],
    stepsCheckedOn,
    images: true,
  },
  shebox: {
    id: 'shebox',
    art: 'work-group',
    stepArt: {
      banner: 'close-banner',
      start: 'press-button',
      fill: 'fill-form',
      otp: 'phone-code',
      save: 'save-number',
    },
    buttons: ['Register Your Complaint', 'Proceed', 'Next'],
    url: 'https://shebox.wcd.gov.in/',
    extraUrls: {},
    related: ['work', 'complaint-letter', 'incident-log'],
    fallbacks: [
      { kind: 'page', to: 'work' },
      { kind: 'page', to: 'complaint-letter' },
      { kind: 'page', to: 'incident-log' },
    ],
    sources: ['officialShebox', 'officialSheboxFaq', 'officialSheboxManual'],
    stepsCheckedOn,
  },
  ncw: {
    id: 'ncw',
    art: 'written-complaint',
    stepArt: { open: 'open-site', you: 'fill-form', other: 'notebook', picture: 'picture-box', save: 'save-number' },
    buttons: ['Not-Mentioned', 'Complaint Status'],
    url: 'https://ncwapps.nic.in/onlinecomplaintsv2/frmPubRegistration.aspx',
    extraUrls: {},
    related: ['complaint-letter', 'incident-log'],
    fallbacks: [
      { kind: 'call', id: 'ncw' },
      { kind: 'call', id: 'women' },
      { kind: 'page', to: 'complaint-letter' },
      { kind: 'page', to: 'incident-log' },
    ],
    sources: ['officialNcwForm', 'officialNcwContact'],
    stepsCheckedOn,
  },
};

export const OFFICIAL_IDS = Object.keys(OFFICIAL_SITES) as OfficialId[];

/** Where platforms explain reporting. Names: `platforms.<id>`. */
export const PLATFORM_LINKS: { id: string; url: string; source: string }[] = [
  { id: 'instagram', source: 'officialInstagram', url: 'https://help.instagram.com/1769410010008691' },
  { id: 'facebook', source: 'officialFacebook', url: 'https://www.facebook.com/help/1753719584844061' },
  { id: 'meta', source: 'officialMeta', url: 'https://www.meta.com/en-gb/safety/topics/bullying-harassment/ncii/' },
  { id: 'whatsapp', source: 'officialWhatsapp', url: 'https://faq.whatsapp.com/1142481766359885/' },
  { id: 'x', source: 'officialCyberAbuse', url: 'https://help.twitter.com/en/rules-and-policies/x-report-violation' },
  { id: 'telegram', source: 'officialTelegram', url: 'https://telegram.org/faq' },
  { id: 'snapchat', source: 'officialSnapchat', url: 'https://help.snapchat.com/hc/en-us/articles/7012399221652-How-do-I-report-abuse-illegal-content-or-other-violations-on-Snapchat' },
  { id: 'google', source: 'officialGoogle', url: 'https://support.google.com/websearch/answer/16305143' },
];

/** `text` cut at the button names: the odd parts are the names. */
export const splitNames = (text: string, names: string[]) =>
  text.split(new RegExp(`(${names.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`));
