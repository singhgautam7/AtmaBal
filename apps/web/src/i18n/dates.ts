/**
 * Dates in the language of the page, always with 0-9 digits like the phone
 * numbers. Chrome ships no month or day names for these three languages, so
 * they are here; everything else comes from Intl.
 */
const NAMES: Record<string, { months: string[]; days: string[] }> = {
  pa: {
    months: ['ਜਨਵਰੀ', 'ਫ਼ਰਵਰੀ', 'ਮਾਰਚ', 'ਅਪ੍ਰੈਲ', 'ਮਈ', 'ਜੂਨ', 'ਜੁਲਾਈ', 'ਅਗਸਤ', 'ਸਤੰਬਰ', 'ਅਕਤੂਬਰ', 'ਨਵੰਬਰ', 'ਦਸੰਬਰ'],
    days: ['ਐਤ', 'ਸੋਮ', 'ਮੰਗਲ', 'ਬੁੱਧ', 'ਵੀਰ', 'ਸ਼ੁੱਕਰ', 'ਸ਼ਨੀ'],
  },
  or: {
    months: ['ଜାନୁଆରୀ', 'ଫେବୃଆରୀ', 'ମାର୍ଚ୍ଚ', 'ଅପ୍ରେଲ', 'ମଇ', 'ଜୁନ', 'ଜୁଲାଇ', 'ଅଗଷ୍ଟ', 'ସେପ୍ଟେମ୍ବର', 'ଅକ୍ଟୋବର', 'ନଭେମ୍ବର', 'ଡିସେମ୍ବର'],
    days: ['ରବି', 'ସୋମ', 'ମଙ୍ଗଳ', 'ବୁଧ', 'ଗୁରୁ', 'ଶୁକ୍ର', 'ଶନି'],
  },
  as: {
    months: ['জানুৱাৰী', 'ফেব্ৰুৱাৰী', 'মাৰ্চ', 'এপ্ৰিল', 'মে’', 'জুন', 'জুলাই', 'আগষ্ট', 'ছেপ্তেম্বৰ', 'অক্টোবৰ', 'নৱেম্বৰ', 'ডিচেম্বৰ'],
    days: ['দেও', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্ৰ', 'শনি'],
  },
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Locale for text with numbers in it: the language, with 0-9 digits. */
export const withDigits = (lang: string) => `${lang}-u-nu-latn`;

/** `value` as 'YYYY-MM-DD' or a time. Pass `timeZone: 'UTC'` for a plain date. */
export function formatDate(
  lang: string,
  value: string | number | Date,
  options: Intl.DateTimeFormatOptions = { dateStyle: 'long', timeZone: 'UTC' },
): string {
  const names = NAMES[lang];
  // en-GB for dates, en-IN for a 12-hour clock.
  const english = options.hour ? 'en-IN' : 'en-GB';
  const format = new Intl.DateTimeFormat(names || lang === 'en' ? english : `${lang}-IN-u-nu-latn`, options);
  if (!names) return format.format(new Date(value));
  return format
    .formatToParts(new Date(value))
    .map(({ type, value: text }) => {
      if (type === 'month') return names.months[MONTHS.indexOf(text.slice(0, 3))] ?? text;
      if (type === 'weekday') return names.days[DAYS.indexOf(text.slice(0, 3))] ?? text;
      return text;
    })
    .join('');
}
