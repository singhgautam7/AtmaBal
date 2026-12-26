import type { Fact, Source } from '../types-facts';

const checkedOn = '2026-12-26';

export const sources: Record<string, Source> = {
  bodySrcAnaphylaxisNhs: {
    title: 'NHS (UK), Anaphylaxis',
    url: 'https://www.nhs.uk/conditions/anaphylaxis/',
    checkedOn: '2026-12-26',
  },
  bodySrcScApril2026: {
    title: 'Supreme Court of India, order of 24 April 2026 (diary no. 24448/2026)',
    url: 'https://api.sci.gov.in/supremecourt/2026/24448/24448_2026_4_65_70489_FinalOrder_24-Apr-2026.pdf',
    checkedOn: '2026-12-26',
  },
  bodySrcHpvPib: {
    title: "PIB backgrounder: Cervical Cancer Vaccination Campaign Launched, 28 February 2026",
    url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2234009",
    checkedOn,
  },
  bodySrcHpvNhs: {
    title: "NHS: HPV vaccine",
    url: "https://www.nhs.uk/vaccinations/hpv-vaccine/",
    checkedOn,
  },
  bodySrcCervixWho: {
    title: "WHO fact sheet: Cervical cancer",
    url: "https://www.who.int/news-room/fact-sheets/detail/cervical-cancer",
    checkedOn,
  },
  bodySrcMtpAct: {
    title: "The Medical Termination of Pregnancy (Amendment) Act, 2021",
    url: "https://prsindia.org/files/bills_acts/acts_parliament/2021/Medical%20Termination%20of%20Pregnancy%20Amendment%20Act%202021.pdf",
    checkedOn,
  },
  bodySrcMtpRules: {
    title: "Medical Termination of Pregnancy (Amendment) Rules, 2021 (Gazette of India)",
    url: "https://prsindia.org/files/bills_acts/bills_parliament/2020/Medical%20Termination%20of%20Pregnancy%20(Amendment)%20Rules,%202021.pdf",
    checkedOn,
  },
  bodySrcMtpAct1971: {
    title: "The Medical Termination of Pregnancy Act, 1971 (copy hosted by NHSRC)",
    url: "https://nhsrcindia.org/sites/default/files/2021-05/MTP_Act-1971.pdf",
    checkedOn,
  },
  bodySrcXvNct: {
    title: "Supreme Court of India: X v. Principal Secretary, Health and Family Welfare Department, Govt. of NCT of Delhi, 29 September 2022",
    url: "https://api.sci.gov.in/supremecourt/2022/21815/21815_2022_2_1501_38628_Judgement_29-Sep-2022.pdf",
    checkedOn,
  },
  bodySrcCac: {
    title: "MoHFW: Comprehensive Abortion Care Training and Service Delivery Guidelines, 2023",
    url: "https://nhm.gov.in/images/pdf/programmes/maternal-health/guidelines/CAC_Training_&_Service_Guidelines_2023.pdf",
    checkedOn,
  },
  bodySrcPocso: {
    title: "The Protection of Children from Sexual Offences Act, 2012 (copy hosted by the Jharkhand High Court)",
    url: "https://jharkhandhighcourt.nic.in/jjcpocso/act-rules/AA2012-32.pdf",
    checkedOn,
  },
  bodySrcPadsPib: {
    title: "PIB: A Small Pink Packet, A Big Change, March 2026",
    url: "https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/mar/doc202635811001.pdf",
    checkedOn,
  },
  bodySrcJanPib: {
    title: "PIB: Pradhan Mantri Bhartiya Janaushadhi Pariyojana (PMBJP)",
    url: "https://www.pib.gov.in/PressReleasePage.aspx?PRID=2236292&reg=3&lang=1",
    checkedOn,
  },
  bodySrcCharter: {
    title: "Charter of Patients’ Rights and Responsibilities, National Council for Clinical Establishments, MoHFW",
    url: "https://clinicalestablishments.mohfw.gov.in/sites/default/files/2023-06/3181.pdf",
    checkedOn,
  },
  bodySrcRksk: {
    title: "MoHFW: Rashtriya Kishor Swasthya Karyakram, Strategy Handbook",
    url: "https://nhm.gov.in/images/pdf/programmes/RKSK/RKSK_Strategy_Handbook.pdf",
    checkedOn,
  },
  bodySrcNhsScreen: {
    title: "NHS: What happens at your cervical screening appointment",
    url: "https://www.nhs.uk/tests-and-treatments/cervical-screening/what-happens/",
    checkedOn,
  },
  calmSrcSigh: {
    title: "Balban and others, Brief structured respiration practices, Cell Reports Medicine, 2023",
    url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/",
    checkedOn,
  },
  calmSrcInsomnia: {
    title: "NHS: Insomnia",
    url: "https://www.nhs.uk/conditions/insomnia/",
    checkedOn,
  },
  calmSrcPtsdWho: {
    title: "WHO fact sheet: Post-traumatic stress disorder",
    url: "https://www.who.int/news-room/fact-sheets/detail/post-traumatic-stress-disorder",
    checkedOn,
  },
  calmSrcPtsdNhs: {
    title: "NHS: Symptoms of post-traumatic stress disorder",
    url: "https://www.nhs.uk/mental-health/conditions/post-traumatic-stress-disorder-ptsd/symptoms/",
    checkedOn,
  },
  calmSrcStressWho: {
    title: "WHO: Stress, questions and answers",
    url: "https://www.who.int/news-room/questions-and-answers/item/stress",
    checkedOn,
  },
  calmSrcStressNhs: {
    title: "NHS: Get help with stress",
    url: "https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/stress/",
    checkedOn,
  },
  calmSrcTelemanas: {
    title: "PIB: National Tele Mental Health Programme, Tele-MANAS",
    url: "https://pib.gov.in/PressReleasePage.aspx?PRID=2100593",
    checkedOn,
  },
};

const fact = (value: string, id: string): Fact => ({
  value,
  sourceTitle: sources[id]!.title,
  sourceUrl: sources[id]!.url,
  checkedOn,
});

export const facts: Record<string, Fact> = {
  bodyHpvAge: fact('14', 'bodySrcHpvPib'),
  bodyHpvWait: fact('30', 'bodySrcHpvPib'),
  bodyScreenAge: fact('30', 'bodySrcCervixWho'),
  bodyMtpWeeksOne: fact('20', 'bodySrcMtpAct'),
  bodyMtpWeeksTwo: fact('24', 'bodySrcMtpAct'),
  bodyMtpPillWeeks: fact('9', 'bodySrcMtpRules'),
  bodyMtpSection: fact('5A', 'bodySrcMtpAct'),
  bodyAdultAge: fact('18', 'bodySrcMtpAct1971'),
  bodyRkskAgeFrom: fact('10', 'bodySrcRksk'),
  bodyRkskAgeTo: fact('19', 'bodySrcRksk'),
  bodyXvYear: fact('2022', 'bodySrcXvNct'),
  bodyPadPrice: fact('1', 'bodySrcPadsPib'),
  bodyPadPackLow: fact('10', 'bodySrcPadsPib'),
  bodyPadPackHigh: fact('12', 'bodySrcPadsPib'),
  calmStudyMinutes: fact('5', 'calmSrcSigh'),
};
