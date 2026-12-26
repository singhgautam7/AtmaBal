import type { Guide } from './types';

export const workGuides: Guide[] = [
  {
    slug: 'work/harassment',
    ns: 'work',
    key: 'harassment',
    minutes: 2,
    sources: ['workPoshAct', 'workPibShebox', 'workLsaAct'],
    next: ['incident-log', 'work/period-leave', 'rights'],
    reviewer: 'lawyer',
    review: 'official',
    openTitle: false,
    actions: {
      'section:where': [{ kind: 'official', id: 'shebox' }],
      'section:police': [
        { kind: 'page', to: 'complaint-letter' },
        { kind: 'call', id: 'legalAid' },
      ],
      end: [{ kind: 'page', to: 'incident-log' }],
    },
  },
  {
    slug: 'work/period-leave',
    ns: 'work',
    key: 'periodLeave',
    minutes: 1,
    sources: ['workKarnatakaHc', 'workLsaAct'],
    next: ['periods/pain', 'work/harassment'],
    reviewer: 'lawyer',
    review: 'official',
    openTitle: true,
    actions: { 'section:ask': [{ kind: 'call', id: 'legalAid' }] },
  },
];
