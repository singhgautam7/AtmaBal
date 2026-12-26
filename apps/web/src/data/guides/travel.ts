import type { Guide } from './types';

export const travelGuides: Guide[] = [
  {
    slug: 'travel',
    ns: 'travel',
    key: 'main',
    minutes: 2,
    sources: ['travelPibRail', 'travelPibButton', 'travelWhatsapp', 'travelGoogleMaps', 'travelBnsAct'],
    next: ['unsafe', 'map', 'helplines'],
    reviewer: 'lawyer',
    review: 'official',
    openTitle: true,
    actions: {
      now: [{ kind: 'call', id: 'emergency' }],
      'section:followed': [{ kind: 'page', to: 'incident-log' }],
      end: [{ kind: 'page', to: 'unsafe' }],
    },
  },
];
