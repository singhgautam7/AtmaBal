import type { Guide } from './types';

export const helpingGuides: Guide[] = [
  {
    slug: 'helping',
    ns: 'helping',
    key: 'main',
    minutes: 2,
    sources: ['helpingWhoHandbook', 'helpingOwhFriend', 'helpingNfhsStudy', 'helpingPocsoAct'],
    next: ['safety-plan', 'options', 'under18/someone-hurt-me'],
    reviewer: 'lawyer',
    review: 'official',
    highRisk: true,
    openTitle: false,
    actions: {
      now: [{ kind: 'call', id: 'emergency' }],
      'section:safe': [{ kind: 'call', id: 'women' }],
      'section:minor': [
        { kind: 'call', id: 'child' },
        { kind: 'page', to: 'under18/someone-hurt-me' },
      ],
      'section:you': [{ kind: 'call', id: 'mental' }],
    },
  },
];
