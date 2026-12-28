export type Outline = 'guide' | 'list' | 'map' | 'numbers' | 'form';

const FORMS = [
  'options',
  'complaint-letter',
  'incident-log',
  'safety-plan',
  'periods/check',
  'periods/doctor-note',
  'periods/diary',
];
const LISTS = [
  '',
  'unsafe',
  'guides',
  'helplines',
  'search',
  'calm',
  'periods',
  'photos',
  'work',
  'body',
  'under18',
  'rights',
  'official',
  'offline',
];

/** The shape of the page she is going to, from its address. */
export function outlineFor(pathname: string): Outline {
  const route = pathname.split('?')[0]!.split('/').filter(Boolean).slice(1).join('/');
  if (route === 'map') return 'map';
  if (route === 'crime') return 'numbers';
  if (FORMS.includes(route)) return 'form';
  return LISTS.includes(route) ? 'list' : 'guide';
}
