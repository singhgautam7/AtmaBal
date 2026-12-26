import type { Fact, Source } from '../types-facts';

const D = '2026-12-26';
const source = (title: string, url: string): Source => ({ title, url, checkedOn: D });

export const sources: Record<string, Source> = {
  officialCyberNotice: source('National Cyber Crime Reporting Portal, Register a Complaint', 'https://cybercrime.gov.in/home'),
  officialCyberFaq: source('National Cyber Crime Reporting Portal, questions', 'https://cybercrime.gov.in/faq'),
  officialCyberStatus: source('National Cyber Crime Reporting Portal, track your complaint', 'https://cybercrime.gov.in/check-status'),
  officialCyberAbuse: source('National Cyber Crime Reporting Portal, report abuse to social media', 'https://cybercrime.gov.in/report-abuse-social-media'),
  officialCyberAnonymous: source('National Cyber Crime Reporting Portal, report anonymously form', 'https://cybercrime.gov.in/crimereportanonymously'),
  officialStopHome: source('StopNCII.org', 'https://stopncii.org/'),
  officialStopCreate: source('StopNCII.org, create your case', 'https://stopncii.org/create-your-case/'),
  officialStopFaq: source('StopNCII.org, questions and answers', 'https://stopncii.org/faq/'),
  officialTid: source('Take It Down, NCMEC', 'https://takeitdown.ncmec.org/'),
  officialShebox: source('SHe-Box, Ministry of Women and Child Development', 'https://shebox.wcd.gov.in/'),
  officialSheboxFaq: source('SHe-Box, questions', 'https://shebox.wcd.gov.in/faq'),
  officialSheboxManual: source('SHe-Box complainant user manual (central government)', 'https://shebox.wcd.gov.in/assets/usermanual/SHe-Box-Centralgovt-Complainant-Usermanual.pdf'),
  officialNcwForm: source('National Commission for Women, complaint form', 'https://ncwapps.nic.in/onlinecomplaintsv2/frmPubRegistration.aspx'),
  officialNcwContact: source('National Commission for Women, contact', 'https://www.ncw.gov.in/contact-us/'),
  officialInstagram: source('Instagram help, report an intimate photo', 'https://help.instagram.com/1769410010008691'),
  officialFacebook: source('Facebook help, report content', 'https://www.facebook.com/help/1753719584844061'),
  officialMeta: source('Meta, sextortion and intimate image abuse', 'https://www.meta.com/en-gb/safety/topics/bullying-harassment/ncii/'),
  officialWhatsapp: source('WhatsApp help, block and report', 'https://faq.whatsapp.com/1142481766359885/'),
  officialTelegram: source('Telegram, questions', 'https://telegram.org/faq'),
  officialSnapchat: source('Snapchat help, report abuse', 'https://help.snapchat.com/hc/en-us/articles/7012399221652-How-do-I-report-abuse-illegal-content-or-other-violations-on-Snapchat'),
  officialGoogle: source('Google help, remove fake sexual content of you', 'https://support.google.com/websearch/answer/16305143'),
};

const fact = (value: string, id: string): Fact => ({
  value,
  sourceTitle: sources[id]!.title,
  sourceUrl: sources[id]!.url,
  checkedOn: D,
});

export const facts: Record<string, Fact> = {
  officialMinChars: fact('200', 'officialCyberNotice'),
  officialMaxChars: fact('1500', 'officialCyberAnonymous'),
  officialIdMb: fact('5', 'officialCyberNotice'),
  officialProofMb: fact('10', 'officialCyberNotice'),
  officialCyberOtpMinutes: fact('30', 'officialCyberFaq'),
  officialShWords: fact('500', 'officialSheboxManual'),
  officialShMb: fact('2', 'officialSheboxManual'),
  officialShOtpMinutes: fact('10', 'officialSheboxManual'),
  officialLcWorkers: fact('10', 'officialSheboxFaq'),
  officialNcwEmail: fact('complaintcell-ncw@nic.in', 'officialNcwContact'),
};
