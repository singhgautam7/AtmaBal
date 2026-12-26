import type { Guide } from './types';

export const under18Guides: Guide[] = [
  {
    slug: 'under18',
    ns: 'under18',
    key: 'hub',
    minutes: 1,
    sources: ['safety1098', 'safety112'],
    next: ['under18/someone-hurt-me', 'under18/online', 'calm'],
    reviewer: 'lawyer',
    review: 'official',
    highRisk: true,
    openTitle: false,
    actions: {
      now: [{ kind: 'call', id: 'child' }, { kind: 'call', id: 'emergency' }],
      end: [{ kind: 'page', to: 'under18/someone-hurt-me' }, { kind: 'page', to: 'under18/online' }],
    },
  },
  {
    slug: 'under18/someone-hurt-me',
    ns: 'under18',
    key: 'someone-hurt-me',
    minutes: 1,
    sources: ['safetyPocso', 'safety1098', 'safety112'],
    next: ['under18/online', 'calm'],
    reviewer: 'lawyer',
    review: 'official',
    highRisk: true,
    openTitle: false,
    actions: {
      now: [{ kind: 'call', id: 'child' }, { kind: 'call', id: 'emergency' }],
      end: [{ kind: 'call', id: 'child' }],
    },
  },
  {
    slug: 'under18/online',
    ns: 'under18',
    key: 'online',
    minutes: 1,
    sources: ['safetyTakeItDown', 'safetySextortion', 'safetyPocso', 'safetyItAct', 'safety1098', 'safety112'],
    next: ['under18/someone-hurt-me', 'calm'],
    reviewer: 'lawyer',
    review: 'official',
    highRisk: true,
    openTitle: false,
    actions: {
      now: [{ kind: 'call', id: 'child' }, { kind: 'call', id: 'emergency' }],
      'section:down': [{ kind: 'official', id: 'takeitdown' }],
      end: [{ kind: 'official', id: 'cybercrime' }, { kind: 'call', id: 'child' }],
    },
  },
];
