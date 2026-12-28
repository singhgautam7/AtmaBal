import type { Guide } from './types';

export const rightsGuides: Guide[] = [
  {
    slug: 'rights/fir-refused',
    ns: 'rights',
    key: 'fir-refused',
    sources: ['safetyBnss', 'safetyBns', 'safetyZeroFir'],
    next: ['rights', 'complaint-letter', 'incident-log'],
    reviewer: 'lawyer',
    review: 'official',
    highRisk: true,
    openTitle: false,
    actions: {
      'section:refused': [{ kind: 'page', to: 'complaint-letter' }, { kind: 'call', id: 'legalAid' }],
      end: [{ kind: 'page', to: 'incident-log' }, { kind: 'call', id: 'women' }],
    },
    order: ['say', 'now', 'path', 'sections.wait', 'folds', 'end'],
    folds: ['sections.rights', 'more.enquiry', 'more.officer', 'more.law'],
    art: {
      'now.area': 'another-area',
      'now.note': 'notebook',
      'now.copy': 'take-copy',
      'path.station': 'station',
      'path.sp': 'post-letter',
      'path.magistrate': 'magistrate',
      'path.help': 'legal-help',
    },
  },
];
