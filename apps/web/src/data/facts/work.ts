import type { Fact, Source } from '../types-facts';

// Also holds the facts and sources of the helping and travel guides.
const C = '2026-12-26';

export const sources: Record<string, Source> = {
  workPoshAct: {
    title: 'Sexual Harassment of Women at Workplace Act, 2013 (India Code)',
    url: 'https://indiacode.gov.in/handle/123456789/496008',
    checkedOn: C,
  },
  workPibShebox: {
    title: 'PIB: An overview of the SH Act 2013 and SHe-Box portal, 12 February 2026',
    url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/feb/doc2026212787901.pdf',
    checkedOn: C,
  },
  workKarnatakaHc: {
    title: 'Karnataka High Court, WP 109734 of 2025, 15 April 2026 (quotes the Government Order; LiveLaw copy)',
    url: 'https://www.livelaw.in/pdf_upload/2026/04/15/document-454528f0-481e-48a8-9529-11e46e8e33ea-667778.pdf',
    checkedOn: C,
  },
  workLsaAct: {
    title: 'Legal Services Authorities Act, 1987, section 12 (India Code)',
    url: 'https://indiacode.gov.in/handle/123456789/492395',
    checkedOn: C,
  },
  helpingWhoHandbook: {
    title: 'WHO: Health care for women subjected to intimate partner violence or sexual violence, clinical handbook (UNFPA copy)',
    url: 'https://www.philippines.unfpa.org/sites/default/files/pub-pdf/WHO_RHR_14.26_eng_1.pdf',
    checkedOn: C,
  },
  helpingOwhFriend: {
    title: 'Office on Women’s Health (US): How to help a friend who is being abused',
    url: 'https://womenshealth.gov/relationships-and-safety/get-help/how-help-friend',
    checkedOn: C,
  },
  helpingNfhsStudy: {
    title: 'Factors associated with help-seeking by women facing intimate partner violence in India, NFHS-5 (PMC11622889)',
    url: 'https://europepmc.org/article/PMC/PMC11622889',
    checkedOn: C,
  },
  helpingPocsoAct: {
    title: 'Protection of Children from Sexual Offences Act, 2012, section 19 (India Code)',
    url: 'https://indiacode.gov.in/handle/123456789/496004',
    checkedOn: C,
  },
  travelPibRail: {
    title: 'PIB: Safety and security of passengers, including women passengers, in trains',
    url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1947078&reg=48&lang=2',
    checkedOn: C,
  },
  travelPibButton: {
    title: 'PIB: Vehicle location tracking devices and emergency buttons in public service vehicles',
    url: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=1551387&reg=3&lang=2',
    checkedOn: C,
  },
  travelWhatsapp: {
    title: 'WhatsApp Help Center: How to use live location',
    url: 'https://faq.whatsapp.com/480865177351335/?cms_platform=android',
    checkedOn: C,
  },
  travelGoogleMaps: {
    title: 'Google Help: Manage your Location Sharing settings',
    url: 'https://support.google.com/maps/answer/7326816?co=GENIE.Platform%3DAndroid&hl=en',
    checkedOn: C,
  },
  travelBnsAct: {
    title: 'Bharatiya Nyaya Sanhita, 2023, section 78 (India Code)',
    url: 'https://indiacode.gov.in/handle/123456789/496548',
    checkedOn: C,
  },
};

const fact = (value: string, source: string): Fact => ({
  value,
  sourceTitle: sources[source]!.title,
  sourceUrl: sources[source]!.url,
  checkedOn: C,
});

export const facts: Record<string, Fact> = {
  workPoshIcMin: fact('10', 'workPoshAct'),
  workPoshFileMonths: fact('3', 'workPoshAct'),
  workPoshExtendMonths: fact('3', 'workPoshAct'),
  workPoshLeaveMonths: fact('3', 'workPoshAct'),
  workPoshInquiryDays: fact('90', 'workPoshAct'),
  workPeriodDays: fact('1', 'workKarnatakaHc'),
  workPeriodMinAge: fact('18', 'workKarnatakaHc'),
  workPeriodMaxAge: fact('52', 'workKarnatakaHc'),
  workPeriodYearDays: fact('12', 'workKarnatakaHc'),
  workPeriodHcDate: fact('15 April 2026', 'workKarnatakaHc'),
  workPeriodChecked: fact('26 December 2026', 'workKarnatakaHc'),
  helpingSoughtHelp: fact('14', 'helpingNfhsStudy'),
  travelRailHelpline: fact('139', 'travelPibRail'),
  travelButtonDate: fact('1 January 2019', 'travelPibButton'),
};
