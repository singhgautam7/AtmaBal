import type { Fact, Source } from '../types-facts';

const D = '2026-12-26';

export const sources: Record<string, Source> = {
  safetyBns: { title: 'Bharatiya Nyaya Sanhita, 2023 (Gazette, MHA)', url: 'https://www.mha.gov.in/files/documents/250883_english01042024.pdf', checkedOn: D },
  safetyBnss: { title: 'Bharatiya Nagarik Suraksha Sanhita, 2023 (Gazette, MHA)', url: 'https://www.mha.gov.in/files/documents/250884_2english_01042024.pdf', checkedOn: D },
  safetyItAct: { title: 'Information Technology Act, 2000 (India Code)', url: 'https://indiacode.gov.in/items/d41fe391-b9c0-40b1-afdc-ad034c7ac62f', checkedOn: D },
  safetyPocso: { title: 'Protection of Children from Sexual Offences Act, 2012 (India Code)', url: 'https://indiacode.gov.in/items/60dad1b9-bbf1-4310-8fa1-62643beab7a6', checkedOn: D },
  safetyItRules: { title: 'IT Rules, 2021, updated as on 10.02.2026 (MeitY)', url: 'https://www.meity.gov.in/static/uploads/2026/03/0b576f2071694b52e4cd6bb1b6dfab1e.pdf', checkedOn: D },
  safetyStopncii: { title: 'StopNCII.org, questions and answers', url: 'https://stopncii.org/faq/', checkedOn: D },
  safetyTakeItDown: { title: 'Take It Down, NCMEC', url: 'https://takeitdown.ncmec.org/', checkedOn: D },
  safetySextortion: { title: 'Sextortion, NCMEC', url: 'https://www.missingkids.org/theissues/sextortion', checkedOn: D },
  safetyIsea: { title: 'Online sextortion advisory, ISEA (MeitY awareness programme)', url: 'https://infosecawareness.in/concept/beware-of-online-sextortion', checkedOn: D },
  safetyCyberFaq: { title: 'National Cyber Crime Reporting Portal, questions', url: 'https://cybercrime.gov.in/faq', checkedOn: D },
  safety1930: { title: 'Helpline 1930, PIB (Ministry of Home Affairs)', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1814120', checkedOn: D },
  safety181: { title: 'Women Helpline 181, PIB', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1910101', checkedOn: D },
  safety1098: { title: 'Child Helpline 1098, Ministry of Women and Child Development', url: 'https://wcd.gov.in/child/child-helpline', checkedOn: D },
  safety112: { title: 'Emergency Response Support System 112', url: 'https://112.gov.in/', checkedOn: D },
  safetyOtp: { title: 'Cyber Security Awareness Booklet, CERT-In', url: 'https://www.cert-in.org.in/PDF/CSA_Booklet.pdf', checkedOn: D },
  safetyGigw: { title: 'Guidelines for Indian Government Websites', url: 'https://guidelines.india.gov.in/guidelines/', checkedOn: D },
  safetyZeroFir: { title: 'SOP on Zero FIR and e-FIR, BPR&D (MHA)', url: 'https://bprd.mha.gov.in/uploads/pdf/SOP_on_Zero_FIR%20&%20eFIR%20-%20NCL%202023.pdf', checkedOn: D },
};

const fact = (value: string, id: string): Fact => ({
  value,
  sourceTitle: sources[id]!.title,
  sourceUrl: sources[id]!.url,
  checkedOn: D,
});

export const facts: Record<string, Fact> = {
  safetyAdultAge: fact('18', 'safetyPocso'),
  safetyTakedownHours: fact('2', 'safetyItRules'),
  safetyItPrivacy: fact('66E', 'safetyItAct'),
  safetyItObscene: fact('67', 'safetyItAct'),
  safetyItExplicit: fact('67A', 'safetyItAct'),
  safetyItChild: fact('67B', 'safetyItAct'),
  safetyBnsVoyeurism: fact('77', 'safetyBns'),
  safetyBnsStalking: fact('78', 'safetyBns'),
  safetyBnsExtortion: fact('308', 'safetyBns'),
  safetyBnsIntimidation: fact('351', 'safetyBns'),
  safetyBnsNotRecording: fact('199', 'safetyBns'),
  safetyBnssFir: fact('173(1)', 'safetyBnss'),
  safetyBnssCopy: fact('173(2)', 'safetyBnss'),
  safetyBnssEnquiry: fact('173(3)', 'safetyBnss'),
  safetyBnssRefusal: fact('173(4)', 'safetyBnss'),
  safetyBnssMagistrate: fact('175(3)', 'safetyBnss'),
  safetySignDays: fact('3', 'safetyBnss'),
  safetyEnquiryDays: fact('14', 'safetyBnss'),
  safetyEnquiryMin: fact('3', 'safetyBnss'),
  safetyEnquiryMax: fact('7', 'safetyBnss'),
  safetyPocsoUse: fact('14', 'safetyPocso'),
  safetyPocsoStorage: fact('15', 'safetyPocso'),
  safetyPocsoReport: fact('19', 'safetyPocso'),
  safetyPocsoPenalty: fact('21', 'safetyPocso'),
  safetyPocsoIdentity: fact('23', 'safetyPocso'),
  safetyPocsoStatement: fact('24', 'safetyPocso'),
  safetyPocsoPresent: fact('26', 'safetyPocso'),
  safetyPocsoMedical: fact('27', 'safetyPocso'),
};
