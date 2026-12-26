import type { Guide } from './types';

export const rightsGuides: Guide[] = [
  {
    slug: 'rights/fir-refused',
    ns: 'rights',
    key: 'fir-refused',
    minutes: 1,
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
  },
];
