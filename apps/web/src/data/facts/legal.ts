import type { Fact, Source } from '../types-facts';
import { sources as safety } from './safety';

const D = '2026-12-26';
const source = (title: string, url: string): Source => ({ title, url, checkedOn: D });
const indiaCode = (title: string, id: string) =>
  source(`${title} (India Code)`, `https://indiacode.gov.in/handle/123456789/${id}`);

export const sources: Record<string, Source> = {
  legalCommencement: indiaCode('Bharatiya Nagarik Suraksha Sanhita, 2023: date in force', '496550'),
  legalBsa: source(
    'Bharatiya Sakshya Adhiniyam, 2023 (Gazette, MHA)',
    'https://www.mha.gov.in/files/documents/250882_english_01042024.pdf',
  ),
  legalLsa: indiaCode('Legal Services Authorities Act, 1987', '492395'),
  legalPwdva: indiaCode('Protection of Women from Domestic Violence Act, 2005', '551251'),
  legalDowry: indiaCode('Dowry Prohibition Act, 1961', '561845'),
  legalPosh: indiaCode('Sexual Harassment of Women at Workplace Act, 2013', '496008'),
  legalItpa: indiaCode('Immoral Traffic (Prevention) Act, 1956', '550896'),
  legalOsc: source(
    'One Stop Centre guidelines, Ministry of Women and Child Development (Odisha copy)',
    'https://wcd.odisha.gov.in/sites/default/files/2021-06/OSCGuidelines-Final.pdf',
  ),
  legalMission: source(
    'Mission Shakti guidelines, Ministry of Women and Child Development (Gujarat copy)',
    'https://wcd.gujarat.gov.in/uploads/pdf/GrsqYQmYg9kCezUP4ypnRItPAB7Cv-LgJ-u.pdf',
  ),
  legalMohfw: source(
    'Health Ministry guidelines on medical care for survivors of sexual violence, 2014 (WHO copy)',
    'https://platform.who.int/docs/default-source/mca-documents/policy-documents/guideline/IND-GBV-19-01-GUIDELINE-2014-eng-MLC-for-Survivors-of-sexual-ViOlence.pdf',
  ),
  legalTakedown: source(
    'Time limits for taking content down, PIB (Ministry of Electronics and IT)',
    'https://pib.gov.in/PressReleasePage.aspx?PRID=2287646',
  ),
};

const all = { ...safety, ...sources };
const fact = (value: string, id: string): Fact => ({
  value,
  sourceTitle: all[id]!.title,
  sourceUrl: all[id]!.url,
  checkedOn: D,
});

export const facts: Record<string, Fact> = {
  legalNewLawsDate: fact('1 July 2024', 'legalCommencement'),
  legalBnsRapeDef: fact('63', 'safetyBns'),
  legalBnsRape: fact('64', 'safetyBns'),
  legalBnsGangRape: fact('70', 'safetyBns'),
  legalBnsModesty: fact('74', 'safetyBns'),
  legalBnsHarassment: fact('75', 'safetyBns'),
  legalBnsInsult: fact('79', 'safetyBns'),
  legalBnsCruelty: fact('85', 'safetyBns'),
  legalBnsCrueltyDef: fact('86', 'safetyBns'),
  legalBnsAbductMarry: fact('87', 'safetyBns'),
  legalBnsAcid: fact('124', 'safetyBns'),
  legalBnsAcidHurt: fact('124(1)', 'safetyBns'),
  legalBnsKidnap: fact('137', 'safetyBns'),
  legalBnsTrafficking: fact('143', 'safetyBns'),
  legalBnssRapeStatement: fact('176(1)', 'safetyBnss'),
  legalBnssHome: fact('179(1)', 'safetyBnss'),
  legalBnssStatement: fact('180(3)', 'safetyBnss'),
  legalBnssMagistrate: fact('183(6)', 'safetyBnss'),
  legalBnssExam: fact('184', 'safetyBnss'),
  legalBnssCompensation: fact('396', 'safetyBnss'),
  legalBnssTreat: fact('397', 'safetyBnss'),
  legalExamHours: fact('24', 'safetyBnss'),
  legalBsaElectronic: fact('63', 'legalBsa'),
  legalLsaSection: fact('12', 'legalLsa'),
  legalPwdvaDef: fact('3', 'legalPwdva'),
  legalPwdvaApply: fact('12', 'legalPwdva'),
  legalPwdvaProtection: fact('18', 'legalPwdva'),
  legalPwdvaResidence: fact('19', 'legalPwdva'),
  legalPwdvaMoney: fact('20', 'legalPwdva'),
  legalDowryGive: fact('3', 'legalDowry'),
  legalDowryDemand: fact('4', 'legalDowry'),
  legalDowryOfficer: fact('8B', 'legalDowry'),
  legalPoshCommittee: fact('4', 'legalPosh'),
  legalPoshLocal: fact('6', 'legalPosh'),
  legalPoshComplaint: fact('9', 'legalPosh'),
  legalPoshMonths: fact('3', 'legalPosh'),
  legalPoshStaff: fact('10', 'legalPosh'),
  legalItpaSoliciting: fact('8', 'legalItpa'),
  legalShelterDays: fact('5', 'legalMission'),
};
