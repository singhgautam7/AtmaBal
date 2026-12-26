import type { Fact, Source } from '../types-facts';

const D = '2026-12-26';

export const facts: Record<string, Fact> = {};

export const sources: Record<string, Source> = {
  crimeNcrb2022: { title: 'Crime in India 2022, Volume I (NCRB)', url: 'https://www.ncrb.mha.gov.in/uploads/nationalcrimerecordsbureau/custom/1701607577CrimeinIndia2022Book1.pdf', checkedOn: D },
  crimeNcrb2023: { title: 'Crime in India 2023, Volume I (NCRB)', url: 'https://www.ncrb.mha.gov.in/uploads/files/1CrimeinIndia2023PartI.pdf', checkedOn: D },
  crimeNcrb2024: { title: 'Crime in India 2024, Volume I (NCRB)', url: 'https://www.ncrb.mha.gov.in/uploads/files/11CrimeinIndia2024-VolumeI.pdf', checkedOn: D },
  crimeLockdown2020: { title: 'Lockdown order of March 2020, PIB (Ministry of Home Affairs)', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1607997', checkedOn: D },
  crimeCovid2021: { title: 'COVID containment order of April 2021, PIB (Ministry of Home Affairs)', url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=1714935', checkedOn: D },
};
